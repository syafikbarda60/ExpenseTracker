// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { Ionicons } from '@expo/vector-icons';

// import HomeScreen from '../screens/HomeScreen';
// import TransactionsScreen from '../screens/TransactionsScreen';
// import TransactionDetailScreen from '../screens/TransactionDetailScreen';
// import AddTransactionScreen from '../screens/AddTransactionScreen';
// import CategoriesScreen from '../screens/CategoriesScreen';
// import CategoryDetailScreen from '../screens/CategoryDetailScreen';
// import StatisticsScreen from '../screens/StatisticsScreen';
// import ProfileScreen from '../screens/ProfileScreen';

// const Tab = createBottomTabNavigator();
// const Stack = createNativeStackNavigator();

// // Stack Navigator untuk Home
// function HomeStack() {
//     return (
//         <Stack.Navigator>
//             <Stack.Screen
//                 name="HomeMain"
//                 component={HomeScreen}
//                 options={{ headerShown: false }}
//             />
//             <Stack.Screen
//                 name="AddTransaction"
//                 component={AddTransactionScreen}
//                 options={{ title: 'Tambah Transaksi' }}
//             />
//             <Stack.Screen
//                 name="TransactionDetail"
//                 component={TransactionDetailScreen}
//                 options={{ title: 'Detail Transaksi' }}
//             />
//         </Stack.Navigator>
//     );
// }

// // Stack Navigator untuk Transactions
// function TransactionsStack() {
//     return (
//         <Stack.Navigator>
//             <Stack.Screen
//                 name="TransactionsMain"
//                 component={TransactionsScreen}
//                 options={{ title: 'Semua Transaksi' }}
//             />
//             <Stack.Screen
//                 name="TransactionDetail"
//                 component={TransactionDetailScreen}
//                 options={{ title: 'Detail Transaksi' }}
//             />
//         </Stack.Navigator>
//     );
// }

// // Stack Navigator untuk Categories
// function CategoriesStack() {
//     return (
//         <Stack.Navigator>
//             <Stack.Screen
//                 name="CategoriesMain"
//                 component={CategoriesScreen}
//                 options={{ title: 'Kategori' }}
//             />
//             <Stack.Screen
//                 name="CategoryDetail"
//                 component={CategoryDetailScreen}
//                 options={{ title: 'Detail Kategori' }}
//             />
//         </Stack.Navigator>
//     );
// }

// export default function AppNavigator() {
//     return (
//         <NavigationContainer>
//             <Tab.Navigator
//                 screenOptions={({ route }) => ({
//                     tabBarIcon: ({ focused, color, size }) => {
//                         let iconName;

//                         if (route.name === 'Home') {
//                             iconName = focused ? 'home' : 'home-outline';
//                         } else if (route.name === 'Transactions') {
//                             iconName = focused ? 'list' : 'list-outline';
//                         } else if (route.name === 'Categories') {
//                             iconName = focused ? 'grid' : 'grid-outline';
//                         } else if (route.name === 'Statistics') {
//                             iconName = focused ? 'stats-chart' : 'stats-chart-outline';
//                         } else if (route.name === 'Profile') {
//                             iconName = focused ? 'person' : 'person-outline';
//                         }

//                         return <Ionicons name={iconName} size={size} color={color} />;
//                     },
//                     tabBarActiveTintColor: '#6366f1',
//                     tabBarInactiveTintColor: 'gray',
//                     headerShown: false,
//                 })}
//             >
//                 <Tab.Screen
//                     name="Home"
//                     component={HomeStack}
//                     options={{ tabBarLabel: 'Beranda' }}
//                 />
//                 <Tab.Screen
//                     name="Transactions"
//                     component={TransactionsStack}
//                     options={{ tabBarLabel: 'Transaksi' }}
//                 />
//                 <Tab.Screen
//                     name="Categories"
//                     component={CategoriesStack}
//                     options={{ tabBarLabel: 'Kategori' }}
//                 />
//                 <Tab.Screen
//                     name="Statistics"
//                     component={StatisticsScreen}
//                     options={{
//                         tabBarLabel: 'Statistik',
//                         headerShown: true,
//                         title: 'Statistik'
//                     }}
//                 />
//                 <Tab.Screen
//                     name="Profile"
//                     component={ProfileScreen}
//                     options={{
//                         tabBarLabel: 'Profil',
//                         headerShown: true,
//                         title: 'Profil'
//                     }}
//                 />
//             </Tab.Navigator>
//         </NavigationContainer>
//     );
// }

import React from 'react';
// HAPUS IMPORT INI:
// import { NavigationContainer } from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screen/HomeScreen';
import TransactionsScreen from '../screen/TransactionsScreen';
import TransactionDetailScreen from '../screen/TransactionDetailScreen';
import AddTransactionScreen from '../screen/AddTransactionScreen';
import CategoriesScreen from '../screen/CategoriesScreen';
import CategoryDetailScreen from '../screen/CategoryDetailScreen';
import StatisticsScreen from '../screen/StatisticsScreen';
import ProfileScreen from '../screen/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stack Navigator untuk Home
function HomeStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="HomeMain"
                component={HomeScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="AddTransaction"
                component={AddTransactionScreen}
                options={{ title: 'Tambah Transaksi' }}
            />
            <Stack.Screen
                name="TransactionDetail"
                component={TransactionDetailScreen}
                options={{ title: 'Detail Transaksi' }}
            />
        </Stack.Navigator>
    );
}

// Stack Navigator untuk Transactions
function TransactionsStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="TransactionsMain"
                component={TransactionsScreen}
                options={{ title: 'Semua Transaksi' }}
            />
            <Stack.Screen
                name="TransactionDetail"
                component={TransactionDetailScreen}
                options={{ title: 'Detail Transaksi' }}
            />
        </Stack.Navigator>
    );
}

// Stack Navigator untuk Categories
function CategoriesStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="CategoriesMain"
                component={CategoriesScreen}
                options={{ title: 'Kategori' }}
            />
            <Stack.Screen
                name="CategoryDetail"
                component={CategoryDetailScreen}
                options={{ title: 'Detail Kategori' }}
            />
        </Stack.Navigator>
    );
}

export default function AppNavigator() {
    // HAPUS <NavigationContainer> wrapper!
    // Langsung return <Tab.Navigator>
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Transactions') {
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Categories') {
                        iconName = focused ? 'grid' : 'grid-outline';
                    } else if (route.name === 'Statistics') {
                        iconName = focused ? 'stats-chart' : 'stats-chart-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#6366f1',
                tabBarInactiveTintColor: 'gray',
                headerShown: false,
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeStack}
                options={{ tabBarLabel: 'Beranda' }}
            />
            <Tab.Screen
                name="Transactions"
                component={TransactionsStack}
                options={{ tabBarLabel: 'Transaksi' }}
            />
            <Tab.Screen
                name="Categories"
                component={CategoriesStack}
                options={{ tabBarLabel: 'Kategori' }}
            />
            <Tab.Screen
                name="Statistics"
                component={StatisticsScreen}
                options={{
                    tabBarLabel: 'Statistik',
                    headerShown: true,
                    title: 'Statistik'
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarLabel: 'Profil',
                    headerShown: true,
                    title: 'Profil'
                }}
            />
        </Tab.Navigator>
    );
}