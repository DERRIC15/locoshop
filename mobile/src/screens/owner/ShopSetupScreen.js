import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { shopApi } from '../../api/shopApi';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

export function ShopSetupScreen() {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('grocery');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('Kurnool');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [pincode, setPincode] = useState('518001');
  const [coords, setCoords] = useState({ lat: 15.835, lng: 78.045 });

  useFocusEffect(
    useCallback(() => {
      loadShop();
    }, [])
  );

  const loadShop = async () => {
    try {
      const data = await shopApi.mine();
      if (data.shop) {
        setShop(data.shop);
        setName(data.shop.name || '');
        setCategory(data.shop.category || 'grocery');
        setPhone(data.shop.phone || '');
        setDescription(data.shop.description || '');
        setLine1(data.shop.address?.line1 || '');
        setCity(data.shop.address?.city || '');
        setStateName(data.shop.address?.state || '');
        setPincode(data.shop.address?.pincode || '');
        setCoords({
          lat: data.shop.location.coordinates[1],
          lng: data.shop.location.coordinates[0]
        });
      }
    } catch {
      setShop(null);
    }
  };

  const useCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permission needed', 'Location permission helps customers find your shop.');
      return;
    }
    const current = await Location.getCurrentPositionAsync({});
    setCoords({ lat: current.coords.latitude, lng: current.coords.longitude });
  };

  const save = async () => {
    setLoading(true);
    const payload = {
      name,
      category,
      phone,
      description,
      address: {
        line1,
        city,
        state: stateName,
        pincode,
        location: coords
      }
    };

    try {
      const data = shop ? await shopApi.update(shop._id, payload) : await shopApi.create(payload);
      setShop(data.shop);
      Alert.alert('Saved', data.shop.status === 'approved' ? 'Shop is live.' : 'Shop saved and pending admin approval.');
    } catch (error) {
      Alert.alert('Could not save shop', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Shop setup</Text>
      {shop ? <Text style={styles.status}>Status: {shop.status}</Text> : null}
      <Input label="Shop name" value={name} onChangeText={setName} />
      <Input label="Category" value={category} onChangeText={setCategory} placeholder="grocery, pharmacy, electronics..." />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Input label="Description" value={description} onChangeText={setDescription} multiline />
      <Input label="Address line" value={line1} onChangeText={setLine1} />
      <Input label="City" value={city} onChangeText={setCity} />
      <Input label="State" value={stateName} onChangeText={setStateName} />
      <Input label="Pincode" value={pincode} onChangeText={setPincode} keyboardType="number-pad" />
      <Text style={styles.coords}>Location: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</Text>
      <Button title="Use current location" variant="secondary" onPress={useCurrentLocation} style={styles.secondary} />
      <Button title="Save shop" onPress={save} loading={loading} style={styles.save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 8
  },
  status: {
    color: colors.primaryDark,
    fontWeight: '900',
    marginBottom: 14,
    textTransform: 'capitalize'
  },
  coords: {
    color: colors.muted,
    marginBottom: 12
  },
  secondary: {
    marginBottom: 12
  },
  save: {
    marginBottom: 20
  }
});
