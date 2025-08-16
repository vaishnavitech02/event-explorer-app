import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, Image } from 'react-native';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Login Screen
const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    // Simple dummy authentication
    if (email && password) {
      await AsyncStorage.setItem('user', JSON.stringify({ email }));
      // Just store the user, the App component will handle navigation automatically
      Alert.alert('Success', 'Login successful!');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Event Explorer</Text>
      <Text style={styles.subtitle}>Login to discover events</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.linkText}>Don't have an account? Sign up</Text>
      </TouchableOpacity>
    </View>
  );
};

// Signup Screen
const SignupScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignup = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    // Simple dummy signup
    await AsyncStorage.setItem('user', JSON.stringify({ email }));
    Alert.alert('Success', 'Account created successfully!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />
      
      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
};

// Events List Screen
const EventsScreen = ({ navigation }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('https://dummyjson.com/products?limit=20');
      const data = await response.json();
      
      // Transform products into events
      const eventsData = data.products.map(product => ({
        id: product.id,
        title: product.title,
        description: product.description,
        image: product.thumbnail,
        date: new Date().toLocaleDateString(), // Dummy date
        location: 'Event Center, City', // Dummy location
        price: product.price
      }));
      
      setEvents(eventsData);
      setLoading(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch events');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading events...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.eventsContainer}>
      <Text style={styles.pageTitle}>Upcoming Events</Text>
      {events.map(event => (
        <TouchableOpacity
          key={event.id}
          style={styles.eventCard}
          onPress={() => navigation.navigate('EventDetail', { event })}
        >
          <Image source={{ uri: event.image }} style={styles.eventImage} />
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.eventDate}>{event.date}</Text>
            <Text style={styles.eventLocation}>{event.location}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

// Event Detail Screen
const EventDetailScreen = ({ route, navigation }) => {
  const { event } = route.params;

  const handleRegister = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) {
        const existingEvents = await AsyncStorage.getItem('registeredEvents');
        const events = existingEvents ? JSON.parse(existingEvents) : [];
        
        // Check if already registered
        const isAlreadyRegistered = events.some(e => e.id === event.id);
        if (isAlreadyRegistered) {
          Alert.alert('Info', 'You are already registered for this event!');
          return;
        }
        
        events.push(event);
        await AsyncStorage.setItem('registeredEvents', JSON.stringify(events));
        Alert.alert('Success', 'Successfully registered for the event!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to register for event');
    }
  };

  return (
    <ScrollView style={styles.detailContainer}>
      <Image source={{ uri: event.image }} style={styles.detailImage} />
      <View style={styles.detailContent}>
        <Text style={styles.detailTitle}>{event.title}</Text>
        <Text style={styles.detailDate}>Date: {event.date}</Text>
        <Text style={styles.detailLocation}>Location: {event.location}</Text>
        <Text style={styles.detailDescription}>{event.description}</Text>
        
        <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
          <Text style={styles.registerButtonText}>Register for Event</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// Profile Screen
const ProfileScreen = () => {
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const eventsData = await AsyncStorage.getItem('registeredEvents');
      
      if (userData) setUser(JSON.parse(userData));
      if (eventsData) setRegisteredEvents(JSON.parse(eventsData));
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  return (
    <ScrollView style={styles.profileContainer}>
      <Text style={styles.pageTitle}>My Profile</Text>
      {user && <Text style={styles.userEmail}>Email: {user.email}</Text>}
      
      <Text style={styles.sectionTitle}>Registered Events ({registeredEvents.length})</Text>
      
      {registeredEvents.length === 0 ? (
        <Text style={styles.noEvents}>No registered events yet</Text>
      ) : (
        registeredEvents.map(event => (
          <View key={event.id} style={styles.registeredEventCard}>
            <Text style={styles.registeredEventTitle}>{event.title}</Text>
            <Text style={styles.registeredEventDate}>{event.date}</Text>
            <Text style={styles.registeredEventLocation}>{event.location}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// Main Tab Navigator
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen name="Events" component={EventsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

// Auth Stack Navigator
const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
};

// Main Stack Navigator
const MainStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: 'Event Details' }} />
    </Stack.Navigator>
  );
};

// Main App Component
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      setIsLoggedIn(!!user);
    } catch (error) {
      console.log('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check auth status periodically when app is focused
  useEffect(() => {
    const interval = setInterval(checkAuthStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#007AFF',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#007AFF',
    textAlign: 'center',
    fontSize: 14,
  },
  eventsContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    textAlign: 'center',
  },
  eventCard: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  eventImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  eventInfo: {
    padding: 15,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  eventLocation: {
    fontSize: 14,
    color: '#666',
  },
  detailContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  detailImage: {
    width: '100%',
    height: 250,
  },
  detailContent: {
    padding: 20,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  detailDate: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  detailLocation: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  detailDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 30,
  },
  registerButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
  },
  registerButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  userEmail: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: 20,
    paddingBottom: 10,
  },
  noEvents: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 50,
  },
  registeredEventCard: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 8,
    elevation: 2,
  },
  registeredEventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  registeredEventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  registeredEventLocation: {
    fontSize: 14,
    color: '#666',
  },
});