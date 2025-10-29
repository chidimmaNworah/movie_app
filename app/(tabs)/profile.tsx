import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Image, FlatList, ActivityIndicator, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { images } from "@/constants/images";
import SearchBar from "@/components/SearchBar";
import MovieCard from "@/components/MovieCard";
import { fetchGenres, fetchMoviesByGenre } from "@/services/api";
import GenreRowCard from "@/components/GenreRow";

const { width } = Dimensions.get("window");
const GENRES_PER_PAGE = 5;

export default function Index() {
    const router = useRouter();
    const [genres, setGenres] = useState<any[]>([]);
    const [visibleGenres, setVisibleGenres] = useState<any[]>([]);
    const [genrePage, setGenrePage] = useState(1);
    const [genreMovies, setGenreMovies] = useState<{ [key: number]: any[] }>({});
    const [loadingGenres, setLoadingGenres] = useState(true);
    const [loadingMoreGenres, setLoadingMoreGenres] = useState(false);
    const [loadingMovies, setLoadingMovies] = useState<{ [key: number]: boolean }>({});
    const [pageByGenre, setPageByGenre] = useState<{ [key: number]: number }>({});

    // ✅ Fetch genres
    useEffect(() => {
        const loadGenres = async () => {
            try {
                const data = await fetchGenres();
                setGenres(data);
                setVisibleGenres(data.slice(0, GENRES_PER_PAGE));
            } catch (err) {
                console.error("Error loading genres:", err);
            } finally {
                setLoadingGenres(false);
            }
        };
        loadGenres();
    }, []);

    // ✅ Fetch movies for a genre
    const loadMoviesForGenre = useCallback(async (genreId: number, page = 1) => {
        setLoadingMovies(prev => ({ ...prev, [genreId]: true }));
        try {
            const data = await fetchMoviesByGenre(genreId, page);
            setGenreMovies(prev => ({
                ...prev,
                [genreId]: page === 1 ? data : [...(prev[genreId] || []), ...data],
            }));
            setPageByGenre(prev => ({ ...prev, [genreId]: page }));
        } catch (err) {
            console.error(`Error loading movies for genre ${genreId}:`, err);
        } finally {
            setLoadingMovies(prev => ({ ...prev, [genreId]: false }));
        }
    }, []);

    // ✅ Initial movies for visible genres
    useEffect(() => {
        visibleGenres.forEach((g) => {
            if (!genreMovies[g.id]) loadMoviesForGenre(g.id, 1);
        });
    }, [visibleGenres]);

    // ✅ Load more genres when scrolling vertically
    const loadMoreGenres = () => {
        if (loadingMoreGenres || visibleGenres.length >= genres.length) return;
        setLoadingMoreGenres(true);
        setTimeout(() => {
            const nextPage = genrePage + 1;
            const next = genres.slice(0, nextPage * GENRES_PER_PAGE);
            setVisibleGenres(next);
            setGenrePage(nextPage);
            setLoadingMoreGenres(false);
        }, 600);
    };

    // ✅ Load more movies horizontally
    const loadMoreMoviesInGenre = (genreId: number) => {
        if (loadingMovies[genreId]) return;
        const nextPage = (pageByGenre[genreId] || 1) + 1;
        loadMoviesForGenre(genreId, nextPage);
    };

    if (loadingGenres) {
        return (
            <View className="flex-1 bg-primary-500 items-center justify-center">
                <ActivityIndicator size="large" color="#fff" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-primary-500">
            <Image
                source={images.bgGradient}
                resizeMode="cover"
                className="absolute w-full h-full z-0"
            />
            <FlatList
                data={visibleGenres}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }}
                ListHeaderComponent={
                    <View className="pt-12 pb-4">
                        <Image source={images.logo} className="w-12 h-10 mx-auto mb-4" />
                        <Text className="text-white text-center mb-5 text-lg font-bold">HOMES & HUBS</Text>
                        <SearchBar onPress={() => router.push("/search")} placeholder="Search for properties" />
                    </View>
                }
                renderItem={({ item }) => (
                    <View className="mb-6">
                        <Text className="text-white text-base font-bold mb-3">{item.name}</Text>
                        <FlatList
                            horizontal
                            data={genreMovies[item.id] || []}
                            keyExtractor={(movie) => movie.id.toString()}
                            renderItem={({ item: movie }) => (
                                <GenreRowCard {...movie} genreName={item.name} />
                            )}
                            onEndReached={() => loadMoreMoviesInGenre(item.id)}
                            onEndReachedThreshold={0.6}
                            showsHorizontalScrollIndicator={false}
                            ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
                            ListFooterComponent={
                                loadingMovies[item.id] ? (
                                    <ActivityIndicator size="small" color="#fff" className="ml-4" />
                                ) : null
                            }
                        />
                    </View>
                )}
                onEndReached={loadMoreGenres}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loadingMoreGenres ? (
                        <ActivityIndicator size="large" color="#fff" className="my-5" />
                    ) : null
                }
            />
        </View>
    );
}
