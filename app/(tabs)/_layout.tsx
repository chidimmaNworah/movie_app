import React from 'react';
import {Tabs} from "expo-router";
import {View, StyleSheet, Text} from 'react-native';
import {Ionicons} from "@expo/vector-icons";
import {Background} from "@react-navigation/elements";

type TabIconProps = {
    focused: boolean;
    name: keyof typeof Ionicons.glyphMap; // valid Ionicon names
    label: string;
};

const TabIcon: React.FC<TabIconProps> = ({ focused, name, label }) => (
    <View
        className={`${focused ? "bg-blue-600/80" : "bg-transparent"} flex flex-row w-full flex-1 min-w-[112px] min-h-16 mt-5 justify-center items-center overflow-hidden rounded-full h-15`}
    >
        <Ionicons
            name={name}
            size={24}
            color={focused ? "white" : "gray"}
        />
        {focused && (
            <Text
                className={`${focused ? "text-gray-100" : "text-gray-800"} text-base font-semibold ml-2`}
            >
                {label}
            </Text>
        )}
    </View>
);

const _Layout = () => {
    return(
        <Tabs
            screenOptions={{
                tabBarShowLabel: false,
                tabBarItemStyle:{
                    width: '100%',
                    height:'100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                },
                tabBarStyle: {
                    backgroundColor: '#0f0D23',
                    borderRadius: 40,
                    marginHorizontal: 5,
                    marginBottom: 38,
                    height: 54,
                    position: 'absolute',
                    overflow: 'hidden',
                    borderWidth: 0,
                    borderColor: '#0f0D23',

                }
            }}
        >
            <Tabs.Screen
            name="index"
            options={{
                title: 'Home',
                headerShown: false,
                tabBarShowLabel: false,
                tabBarIcon: ({ focused }) => (
                    <TabIcon focused={focused} name="home" label="Home" />
                )
            }}/>
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    headerShown: false,
                    tabBarShowLabel: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} name="archive" label="Genres" />
                    )
                }}/>
            <Tabs.Screen
                name="saved"
                options={{
                    title: 'Saved',
                    headerShown: false,
                    tabBarShowLabel: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} name="bookmark" label="Saved" />
                    )
                }}/>
            <Tabs.Screen
                name="search"
                options={{
                    title: 'Search',
                    headerShown: false,
                    tabBarShowLabel: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} name="search" label="Search" />
                    )
                }}/>
        </Tabs>

    )
}

export default _Layout