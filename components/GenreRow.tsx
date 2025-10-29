import React from 'react';
import {View, Text, TouchableOpacity, Image} from "react-native";
import {Link} from "expo-router";
import {Movie} from "@/types";
import {Ionicons} from "@expo/vector-icons";

type Props = Movie & { genreName?: string };

const GenreRowCard = ({ id, poster_path, title, vote_average, release_date, genreName }: Props) => {

    return (
        <Link href={`/apartments/${id}`} asChild>
            <TouchableOpacity style={{ width: 140, marginRight: 10 }}>

                <Image
                    source={{
                        uri: poster_path
                            ? `https://image.tmdb.org/t/p/w500${poster_path}`
                            : 'https://placehold.co/600x400/1a1a1a/ffffff.png',
                    }}
                    style={{ width: '100%', height: 200, borderRadius: 10 }}
                    resizeMode="cover"
                />

                <Text className="text-sm font-bold text-white mt-2" numberOfLines={1}>{title}</Text>
                <View className="flex-row items-center justify-start gap-x-1">
                    <Ionicons name="star" className="size-4 color-amber-400" />
                    <Text className=" text-white text-xs font-bold uppercase">{Math.round(vote_average/2)}</Text>
                </View>
                <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-gray-300 font-medium mt-1">{release_date?.split('-')[0]}</Text>
                    <Text className="text-xs uppercase  text-gray-300 font-medium mt-1">{genreName}</Text>
                </View>
            </TouchableOpacity>
        </Link>
    );
};

export default GenreRowCard;