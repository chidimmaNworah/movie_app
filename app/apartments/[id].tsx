import React, { useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from "expo-router";
import useFetch from "@/services/useFetch";
import { fetchMovieDetails } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import * as NavigationBar from 'expo-navigation-bar'; // 👈 import this

interface MovieInfoProps {
    label: string;
    value?: string | number | null;
}

const MovieInfo = ({ label, value }: MovieInfoProps) => (
    <View className="flex-col items-start justify-center mt-5">
        <Text className="text-gray-400 font-normal text-sm">{label}</Text>
        <Text className="text-gray-300 font-bold text-sm mt-2">{value || 'N/A'}</Text>
    </View>
);

const ApartmentDetails = () => {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { data: movie } = useFetch(() => fetchMovieDetails(id as string));

    // 👇 Hide the Android navigation bar when this screen mounts
    useEffect(() => {
        const hideNavBar = async () => {
            try {
                await NavigationBar.setVisibilityAsync("hidden");
                await NavigationBar.setBehaviorAsync("overlay-swipe");
            } catch (error) {
                console.warn("Failed to hide navigation bar:", error);
            }
        };

        hideNavBar();

        // 👇 Restore nav bar when leaving the page
        return () => {
            NavigationBar.setVisibilityAsync("visible").catch(() => {});
        };
    }, []);

    return (
        <View className="bg-primary-500 flex-1">
            <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
                <View>
                    <Image
                        source={{ uri: `https://image.tmdb.org/t/p/w500${movie?.poster_path}` }}
                        className="w-full h-[550px]"
                        resizeMode="stretch"
                    />
                    <View className="flex-col items-start justify-center mt-5 px-5">
                        <Text className="text-white font-bold text-xl">{movie?.title}</Text>
                        <View className="flex-row items-center gap-x-1 mt-2">
                            <Text className="text-gray-100 text-sm">{movie?.release_date?.split('_')[0]}</Text>
                            <Text className="text-gray-100 text-sm">{movie?.runtime}</Text>
                        </View>
                        <View className="flex-row items-center bg-blue-950 px-2 py-1 rounded-md gap-x-2 mt-2">
                            <Ionicons name="star" color="gray" />{" "}
                            <Text className="text-white font-bold text-sm">
                                {Math.round(movie?.vote_average ?? 0)}/10
                            </Text>
                            <Text className="text-gray-300 font-bold text-sm">
                                ({movie?.vote_count} votes)
                            </Text>
                        </View>
                        <MovieInfo label="Overview" value={movie?.overview} />
                        <MovieInfo label="Genres" value={movie?.genres?.map((g) => g.name).join(' - ') || 'N/A'} />
                        <View className="flex flex-row justify-between w-1/2">
                            <MovieInfo label="Budget" value={`$${movie?.budget / 1_000_000} million`} />
                            <MovieInfo label="Revenue" value={`$${Math.round(movie?.revenue) / 1_000_000}`} />
                        </View>
                        <MovieInfo
                            label="Production Companies"
                            value={movie?.production_companies.map((c) => c.name).join(' - ') || 'N/A'}
                        />
                    </View>
                </View>
            </ScrollView>

            <TouchableOpacity
                className="absolute bottom-10 left-0 right-0 mx-5 bg-blue-700 rounded-lg py-3.5 flex flex-row items-center justify-center z-50"
                onPress={router.back}
            >
                <Ionicons name="arrow-forward" color="#fff" style={{ transform: [{ rotate: '180deg' }], marginRight: 4 }} />
                <Text className="text-white font-semibold text-base">Go back</Text>
            </TouchableOpacity>
        </View>
    );
};

export default ApartmentDetails;
