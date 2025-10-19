import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const API_KEY = 'b83ada47aab71a05acfebee3e67e4b77';

const getDate = (dateString) => {
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const date = new Date(dateString);
  return days[date.getDay()];
};


const Current = (Props) => {
  const actualTime = new Date();
  const hrs = actualTime.getHours();
  const min = actualTime.getMinutes().toString().padStart(2, '0'); 
  const formattedTime = `${hrs}:${min}`; 

  return (
    <View style={styles.currentBox}>
      <Text style={styles.currentLocation}>{Props.city}</Text>
      <Text style={styles.currentTemp}>{Math.round(Props.temp)}°C</Text>
      <Text style={styles.currentWeather}>{Props.weather}</Text>
      <Text style={styles.currentTime}>
        {Props.day} - {formattedTime}
      </Text>
    </View>
  );
};

const Item = (Props) => {
  return (
    <View style={styles.item}>
      <View style={styles.itemDetails}>
        <Text style={styles.itemDay}>{Props.day}</Text>
        <Text style={styles.itemTime}>{Props.d}</Text>
      </View>

      <View style={styles.itemWeather}>
        <Text style={styles.itemTemp}>{Math.round(Props.temp)}°C</Text>
        <Image
          style={styles.img}
          source={{
            uri: `https://openweathermap.org/img/wn/${Props.icon}@2x.png`,
          }}
        />
      </View>
    </View>
  );
};

export default function App() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [currentData, setCurrentData] = useState(null);
  const [text, onChangeText] = useState('Hermosillo');
  const [state, setState] = useState(text);

  const getCurrentData = async (city) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );
      const json = await response.json();
      setCurrentData(json);
    } catch (err) {
      console.log(err);
      setCurrentData(null); 
    }
  };

  const getData = async (city) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
      );
      const json = await response.json();
      setData(json.list || []); 
    } catch (err) {
      console.log(err);
      setData([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData(state);
    getCurrentData(state);
  }, []);


  useEffect(() => {
    setLoading(true); 
    getData(state);
    getCurrentData(state);
  }, [state]);


  useEffect(() => {
    const timer = setTimeout(() => {
      if (text) {
        setState(text);
      }
    }, 1000); 
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <SafeAreaProvider>
    <ScrollView style={styles.mainContainer}>
      <Text style={styles.title}> Weather App</Text>

      <TextInput
        style={styles.input}
        onChangeText={onChangeText}
        value={text}
        placeholder="Search for a city..."
        placeholderTextColor="#023e8a"
      />

      {currentData && currentData.main ? (
        <Current
          city={currentData.name} 
          day={getDate(currentData.dt * 1000)}
          temp={currentData.main.temp}
          weather={currentData.weather[0].main} 
        />
      ) : (
        <View style={styles.currentBox}>
            <Text style={styles.currentWeather}>City not found</Text>
        </View>
      )}


      {isLoading ? (
        <ActivityIndicator style={styles.loader} size="large" color="#0077b6" />
      ) : (
        <FlatList
          data={data}
          renderItem={({ item }) => {
            const [date, time] = item.dt_txt.split(' ');
            const friendlyTime = time.substring(0, 5); 
            const day = getDate(date);
            return (
              <Item
                d={friendlyTime}
                day={day}
                temp={item.main.temp}
                icon={item.weather[0].icon}
              />
            );
          }}
          keyExtractor={(item) => item.dt_txt}
        />
      )}
    </ScrollView>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#caf0f8', 
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#03045e', 
    textAlign: 'center',
    marginVertical: 20,
  },
  input: {
    fontSize: 18,
    borderRadius: 15,
    borderWidth: 0, 
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#ade8f4', 
    color: '#03045e', 
  },
  loader: {
    marginTop: 50,
  },

  currentBox: {
    backgroundColor: '#0077b6', 
    borderRadius: 20,
    padding: 25,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderColor: "#5390d9",
    borderWidth: 5,  
  },
  currentLocation: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  currentTemp: {
    fontSize: 72,
    fontWeight: '200', 
    color: '#ffffff',
    marginVertical: 5,
  },
  currentWeather: {
    fontSize: 20,
    color: '#ade8f4', 
    textTransform: 'capitalize',
  },
  currentTime: {
    fontSize: 16,
    color: '#ade8f4', 
    marginTop: 10,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#90e0ef', 
    borderRadius: 15,
    padding: 15,
    marginVertical: 6,
    marginHorizontal: 20,
  },
  itemDay: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#03045e',
  },
  itemTime: {
    fontSize: 14,
    color: '#023e8a',
  },
  itemWeather: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemTemp: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#03045e',
    marginRight: 10,
  },
  img: {
    width: 50,
    height: 50,
  },
});
