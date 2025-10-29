import React from 'react';
import {Client, Databases, Query, ID} from "react-native-appwrite"
import {Movie} from "@/types";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID= process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;
const ENDPOINT_URL = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;

const client = new Client().setEndpoint(`${ENDPOINT_URL}`).setProject(`${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`);

const database = new Databases(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
    try {
        const result = await database.listDocuments({
            databaseId: DATABASE_ID,
            collectionId: COLLECTION_ID,
            queries: [Query.equal('searchTerm', query)],
        });
        if (result.documents.length > 0) {
            const existingMovie = result.documents[0];
            await database.updateDocument(
                DATABASE_ID,
                COLLECTION_ID,
                existingMovie.$id,
                {
                    count: existingMovie.count + 1
                }
            )
        } else {
            await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
                searchTerm: query,
                movie_id: movie.id,
                count: 1,
                title: movie.title,
                poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            })
        }
    }catch (error) {
        console.log(error);
        throw error;
    }
};

export const getTrendingMovies = async (): Promise<Movie[] | undefined> => {
    try {
        const result = await database.listDocuments({
            databaseId: DATABASE_ID,
            collectionId: COLLECTION_ID,
            queries: [Query.limit(5), Query.orderDesc('count')],
        });
        return result.documents as unknown as Movie[];
    }catch (error){
        console.log(error);
        return undefined;
    }
}