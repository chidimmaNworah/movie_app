// import { Text, View } from "react-native";
// import {Link} from "expo-router";
// import {Ionicons} from "@expo/vector-icons";
//
// export default function Saved() {
//     return (
//         <View className="flex-1 bg-blue-950 px-10"
//         >
//             <View className="flex justify-center items-center flex-1 flex-col gap-5">
//                 <Ionicons name="save-outline" size={20} color="#fff" />
//                 <Text className="text-gray-500 text-base">Save</Text>
//             </View>
//         </View>
//     );
// }

import {Text, View, Image, ScrollView, ActivityIndicator, FlatList, Dimensions} from "react-native";
import {Link} from "expo-router";
import {images} from "@/constants/images";
import SearchBar from "@/components/SearchBar";
import {useRouter} from "expo-router";
import useFetch from "@/services/useFetch";
import {fetchMovies} from "@/services/api";
import MovieCard from "@/components/MovieCard";
import {getTrendingMovies} from "@/services/appwrite";
import TrendingCard from "@/components/TrendingCard";
import React, { useEffect, useState, useCallback } from "react";
import { fetchGenres, fetchMoviesByGenre } from "@/services/api";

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

    const {
        data: trendingMovies, loading: trendingMoviesLoading, error: trendingMoviesError,
    } = useFetch(getTrendingMovies)
    const {data: movies, loading: moviesLoading, error: moviesError} = useFetch(() => fetchMovies({
        query: 'iron man'
    }))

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
        <View className="flex-1 bg-primary-500"
        >
            <Image
                source={images.bgGradient}
                resizeMode="cover" // this is key!
                className="absolute w-full h-full z-0"
            />

            <ScrollView className="flex-1 px-5 z-10" showsVerticalScrollIndicator={false} contentContainerStyle={{
                minHeight: "100%", paddingBottom: 10
            }}>
                <FlatList
                    data={visibleGenres}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }}
                    ListHeaderComponent={
                        <View className="pt-12 pb-4">
                            <Image source={images.logo} className="w-12 h-10 mx-auto mb-4" />
                            <Text className="text-white text-center mb-5 text-lg font-bold">VIEHUBS</Text>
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
                                    <MovieCard {...movie} />
                                )}
                                onEndReached={() => loadMoreMoviesInGenre(item.id)}
                                onEndReachedThreshold={0.6} showsHorizontalScrollIndicator={false}
                                ItemSeparatorComponent={() => <View style={{ width: 2 }} />}
                                contentContainerStyle={{
                                    paddingHorizontal: 10,
                                    gap: 8,
                                }}
                                // numColumns={3}
                                //     columnWrapperStyle={{
                                //     justifyContent: 'flex-start',
                                //     gap: 20,
                                //     paddingRight: 5,
                                //     marginBottom: 10
                                // }}
                                // ListFooterComponent={
                                //     loadingMovies[item.id] ? (<ActivityIndicator size="small" color="#fff" className="ml-4" />
                                //     ) : null
                                // }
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

                {moviesLoading || trendingMoviesLoading ? (
                    <ActivityIndicator size="large" color="0000ff" className=" self-center" />
                ): moviesError || trendingMoviesError ? (
                    <Text>Error: {moviesError?.message || trendingMoviesError?.message}</Text>
                ): (
                    <View className="flex-1 mt-5">
                        {/*<SearchBar onPress={() => router.push("/search")} placeholder="Search for properties" />*/}
                        {trendingMovies && (
                            <View className="mt-10">
                                <Text className="text-lg text-white font-bold mb-3">Trending Movies</Text>
                            </View>
                        )}
                        <>
                            <FlatList
                                horizontal showsHorizontalScrollIndicator={false}
                                ItemSeparatorComponent={() => <View className="w-4" />}
                                className="mb-4 mt-3"
                                data={trendingMovies} renderItem={({
                                                                       item, index }
                            ) => (
                                <TrendingCard movie={item} index={index} />
                            )}
                                keyExtractor={(item) => item.movie_id}
                            />
                            <Text className="text-lg text-white font-bold mt-5 mb-3">Latest Movies</Text>
                            <FlatList data={movies || []} renderItem={({item}) => (
                                <MovieCard {...item} />
                            )}
                                      keyExtractor={(item) => item.id.toString()} numColumns={3} columnWrapperStyle={{
                                justifyContent: 'flex-start',
                                gap: 20,
                                paddingRight: 5,
                                marginBottom: 10
                            }}
                                      className="mt-2 pb-32"
                                      scrollEnabled={false}
                            />
                        </>
                    </View>
                )}

            </ScrollView>
        </View>
    );
}
