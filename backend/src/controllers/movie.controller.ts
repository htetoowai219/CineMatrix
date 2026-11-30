import { Request, Response } from "express";
import mongoose from "mongoose";
import { Movie } from "../models/movie.model";
import { Screening } from "../models/screening.model";
import { uploadImageToCloudinary } from "../utils/cloudinary.util";
import {
  isTmdbConfigured,
  searchTmdbMovies,
  getTmdbMovie,
} from "../utils/tmdb.util";

const POSTER_FOLDER = "cinematrix/movies/posters";
const BACKDROP_FOLDER = "cinematrix/movies/backdrops";

type MovieUploadFiles = {
  posterImage?: Express.Multer.File[];
  backdropImage?: Express.Multer.File[];
};

// Normalizes array-typed fields sent either as a JSON array or as a
// comma-separated string (when submitted via multipart FormData).
const toArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const getAllMoviesController = async (req: Request, res: Response) => {
  try {
    const { status, genre } = req.query;
    const filter: Record<string, unknown> = {};

    if (status) filter.status = status;
    if (genre) filter.genres = genre;

    const movies = await Movie.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Movies fetched successfully.",
      count: movies.length,
      movies,
    });
  } catch (error) {
    console.error("Fetch movies error:", error);
    return res
      .status(500)
      .json({ message: "Internal server error fetching movies." });
  }
};

export const getMovieByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id))) {
      return res.status(400).json({ message: "Invalid movie ID format." });
    }

    const movie = await Movie.findById(id);

    if (!movie) {
      return res.status(404).json({ message: "Movie not found." });
    }

    return res.status(200).json({
      message: "Movie retrieved successfully.",
      movie,
    });
  } catch (error) {
    console.error("Fetch movie by ID error:", error);
    return res
      .status(500)
      .json({ message: "Internal server error fetching movie details." });
  }
};

export const createMovieController = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin role required." });
    }

    const files = req.files as MovieUploadFiles | undefined;

    const {
      title,
      tagline,
      synopsis,
      durationMinutes,
      releaseDate,
      originalLanguage,
      contentRating,
      trailerUrl,
      director,
      status,
      createdByCinemaId,
    } = req.body;

    // Image files take precedence over URL fields; the URL is stored once the
    // file has been pushed to Cloudinary.
    let posterUrl = req.body.posterUrl;
    let backdropUrl = req.body.backdropUrl;

    if (files?.posterImage?.[0]) {
      const { secure_url } = await uploadImageToCloudinary(
        files.posterImage[0],
        POSTER_FOLDER,
      );
      posterUrl = secure_url;
    }

    if (files?.backdropImage?.[0]) {
      const { secure_url } = await uploadImageToCloudinary(
        files.backdropImage[0],
        BACKDROP_FOLDER,
      );
      backdropUrl = secure_url;
    }

    if (
      !title ||
      !synopsis ||
      !durationMinutes ||
      !releaseDate ||
      !originalLanguage ||
      !contentRating ||
      !director
    ) {
      return res.status(400).json({
        message: "Missing required movie fields.",
      });
    }

    if (!posterUrl || !backdropUrl) {
      return res.status(400).json({
        message: "Poster and backdrop images are required.",
      });
    }

    const newMovie = new Movie({
      title,
      tagline,
      synopsis,
      durationMinutes,
      releaseDate,
      originalLanguage,
      contentRating,
      posterUrl,
      backdropUrl,
      trailerUrl,
      director,
      castMembers: toArray(req.body.castMembers),
      genres: toArray(req.body.genres),
      status,
      createdByCinemaId,
    });

    await newMovie.save();

    return res.status(201).json({
      message: "Movie created successfully.",
      movie: newMovie,
    });
  } catch (error) {
    console.error("Create movie error:", error);
    return res
      .status(500)
      .json({ message: "Internal server error creating movie." });
  }
};

export const tmdbSearchController = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin role required." });
    }
    if (!isTmdbConfigured()) {
      return res.status(503).json({
        message: "TMDB integration is not configured (TMDB_API_KEY missing).",
      });
    }

    const query = String(req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({ message: "Search query is required." });
    }

    const year = req.query.year ? Number(req.query.year) : undefined;
    const results = await searchTmdbMovies(query, year);

    return res.status(200).json({
      message: "TMDB search results.",
      count: results.length,
      results,
    });
  } catch (error) {
    console.error("TMDB search error:", error);
    const message =
      error instanceof Error ? error.message : "TMDB search failed.";
    return res.status(502).json({ message });
  }
};

export const tmdbImportController = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin role required." });
    }
    if (!isTmdbConfigured()) {
      return res.status(503).json({
        message: "TMDB integration is not configured (TMDB_API_KEY missing).",
      });
    }

    const tmdbId = Number(req.body.tmdbId);
    if (!Number.isInteger(tmdbId)) {
      return res.status(400).json({ message: "A valid tmdbId is required." });
    }

    const data = await getTmdbMovie(tmdbId);

    const existing = await Movie.findOne({ title: data.title });
    if (existing) {
      return res.status(409).json({
        message: `"${data.title}" already exists in the database.`,
      });
    }

    const movie = new Movie({
      title: data.title,
      tagline: data.tagline,
      synopsis: data.synopsis,
      durationMinutes: data.durationMinutes,
      releaseDate: new Date(data.releaseDate),
      originalLanguage: data.originalLanguage,
      contentRating: data.contentRating,
      posterUrl: data.posterUrl,
      backdropUrl: data.backdropUrl,
      trailerUrl: data.trailerUrl,
      director: data.director,
      castMembers: data.castMembers,
      genres: data.genres,
      status: "UPCOMING",
    });
    await movie.save();

    return res.status(201).json({
      message: `"${movie.title}" imported from TMDB.`,
      movie,
    });
  } catch (error) {
    console.error("TMDB import error:", error);
    const message =
      error instanceof Error ? error.message : "TMDB import failed.";
    return res.status(502).json({ message });
  }
};

const MOVIE_EDITABLE_FIELDS = [
  "title",
  "tagline",
  "synopsis",
  "durationMinutes",
  "releaseDate",
  "originalLanguage",
  "contentRating",
  "posterUrl",
  "backdropUrl",
  "trailerUrl",
  "director",
  "castMembers",
  "genres",
  "status",
  "createdByCinemaId",
] as const;

export const updateMovieController = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin role required." });
    }

    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(String(id))) {
      return res.status(400).json({ message: "Invalid movie ID format." });
    }

    const files = req.files as MovieUploadFiles | undefined;
    const body = req.body || {};
    const updateData: Record<string, unknown> = {};

    for (const field of MOVIE_EDITABLE_FIELDS) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (files?.posterImage?.[0]) {
      const { secure_url } = await uploadImageToCloudinary(
        files.posterImage[0],
        POSTER_FOLDER,
      );
      updateData.posterUrl = secure_url;
    }

    if (files?.backdropImage?.[0]) {
      const { secure_url } = await uploadImageToCloudinary(
        files.backdropImage[0],
        BACKDROP_FOLDER,
      );
      updateData.backdropUrl = secure_url;
    }

    if (updateData.castMembers !== undefined) {
      updateData.castMembers = toArray(updateData.castMembers);
    }
    if (updateData.genres !== undefined) {
      updateData.genres = toArray(updateData.genres);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No fields provided to update." });
    }

    const updatedMovie = await Movie.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!updatedMovie) {
      return res.status(404).json({ message: "Movie not found." });
    }

    return res.status(200).json({
      message: "Movie updated successfully.",
      movie: updatedMovie,
    });
  } catch (error) {
    console.error("Update movie error:", error);
    return res
      .status(500)
      .json({ message: "Internal server error updating movie." });
  }
};

export const deleteMovieController = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin role required." });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id))) {
      return res.status(400).json({ message: "Invalid movie ID format." });
    }

    const upcomingScreening = await Screening.findOne({
      movieId: id,
      startTime: { $gte: new Date() },
    }).select("_id");
    if (upcomingScreening) {
      return res.status(409).json({
        message: "Cannot delete a movie with upcoming screenings.",
      });
    }

    const deletedMovie = await Movie.findByIdAndDelete(id);

    if (!deletedMovie) {
      return res.status(404).json({ message: "Movie not found." });
    }

    return res.status(200).json({
      message: "Movie deleted successfully.",
    });
  } catch (error) {
    console.error("Delete movie error:", error);
    return res
      .status(500)
      .json({ message: "Internal server error deleting movie." });
  }
};
