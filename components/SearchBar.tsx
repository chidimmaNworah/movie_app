import React from 'react';
import {Image, Text, TextInput, View, Pressable} from "react-native";
import {Ionicons} from "@expo/vector-icons";

interface Props {
    placeholder: string;
    onPress?: () => void;
    value?: string;
    onChangeText?: (text: string) => void;
}
const SearchBar = ({placeholder, onPress, value, onChangeText}: Props) => {
    return (
        <View className="flex-row items-center bg-primary-500 h-18 rounded-full px-5 py-4">
            <Ionicons name="search" size={24} color="#ab8bff" />
            <TextInput onPress={onPress} placeholder={placeholder} value={value} onChangeText={onChangeText} placeholderTextColor="#a8b5db" className="flex-1 ml-2 text-white outline-none border-none" />
        </View>
        // <Pressable
        //     onPress={onPress}
        //     className="flex-row items-center bg-primary-500 h-10 rounded-full px-5 py-4"
        // >
        //     <Ionicons name="search" size={20} color="#ab8bff" />
        //     <Text className="flex-1 ml-2 text-white">{placeholder}</Text>
        // </Pressable>
    );
};

export default SearchBar;