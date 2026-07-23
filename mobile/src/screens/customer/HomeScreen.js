import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { shopApi } from '../../api/shopApi';
import { productApi } from '../../api/productApi';
import { EmptyState } from '../../components/EmptyState';
import { FreeMap } from '../../components/FreeMap';
import { Screen } from '../../components/Screen';
import { ShopCard } from '../../components/ShopCard';
import { addToCart } from '../../store/cartSlice';
import { DEFAULT_LOCATION } from '../../config/env';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const categoryRail = [
  { id: '', label: 'For you', icon: 'sparkles', tone: '#F3E8FF' },
  { id: 'grocery', label: 'Grocery', icon: 'basket', tone: '#E0F2FE' },
  { id: 'food', label: 'Fresh', icon: 'leaf', tone: '#DCFCE7' },
  { id: 'pharmacy', label: 'Pharmacy', icon: 'medical', tone: '#FFE4E6' },
  { id: 'electronics', label: 'Gadgets', icon: 'flash', tone: '#FEF3C7' }
];

const miniOffers = [
  {
    title: 'Daily staples',
    subtitle: 'Smart picks for your basket',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500',
    query: 'rice oil pulses',
    tone: '#EEF2FF'
  },
  {
    title: 'Personal care',
    subtitle: 'Restock in one tap',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
    query: 'personal care',
    tone: '#ECFDF5'
  },
  {
    title: 'Home refresh',
    subtitle: 'Smart home essentials',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500',
    query: 'home essentials',
    tone: '#FFF7ED'
  }
];

const curatedDeals = [
  {
    _id: 'dshops-produce-box',
    name: 'Fresh produce box',
    category: 'grocery',
    discount: '10 min delivery',
    price: 249,
    stock: 18,
    images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?w=500']
  },
  {
    _id: 'dshops-summer-care',
    name: 'Summer skin care',
    category: 'beauty',
    discount: 'Matched deal',
    price: 199,
    stock: 7,
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500']
  },
  {
    _id: 'dshops-clean-set',
    name: 'Kitchen cleaning set',
    category: 'home',
    discount: 'Under Rs 199',
    price: 179,
    stock: 11,
    images: ['https://images.unsplash.com/photo-1563453392212-326f5e854473?w=500']
  },
  {
    _id: 'dshops-footwear',
    name: 'Weekend footwear picks',
    category: 'fashion',
    discount: 'Trending locally',
    price: 399,
    stock: 5,
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500']
  }
];

function SectionTitle({ title, caption, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleBlock}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {caption ? <Text style={styles.sectionCaption}>{caption}</Text> : null}
      </View>
      {action ? (
        <Pressable style={styles.textAction} onPress={onAction}>
          <Text style={styles.textActionLabel}>{action}</Text>
          <Ionicons name="arrow-forward" size={13} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

function CategoryChip({ item, active, onPress }) {
  return (
    <Pressable style={[styles.categoryChip, active && styles.categoryChipActive]} onPress={onPress}>
      <View style={[styles.categoryIcon, { backgroundColor: item.tone }]}>
        <Ionicons name={item.icon} size={21} color={active ? colors.primaryDark : colors.ink} />
      </View>
      <Text style={[styles.categoryLabel, active && styles.categoryLabelActive]} numberOfLines={1}>{item.label}</Text>
    </Pressable>
  );
}

function MiniOffer({ offer, onPress }) {
  return (
    <Pressable style={[styles.miniOffer, { backgroundColor: offer.tone }]} onPress={onPress}>
      <View style={styles.miniOfferText}>
        <Text style={styles.miniOfferTitle} numberOfLines={1}>{offer.title}</Text>
        <Text style={styles.miniOfferSubtitle} numberOfLines={1}>{offer.subtitle}</Text>
      </View>
      <Image source={{ uri: offer.image }} style={styles.miniOfferImage} />
    </Pressable>
  );
}

function DealTile({ item, onPress, onAdd }) {
  const canAdd = Boolean(onAdd);

  return (
    <Pressable style={styles.dealTile} onPress={onPress}>
      <Image source={{ uri: item.images?.[0] }} style={styles.dealImage} />
      <View style={styles.stockPulse}>
        <View style={styles.pulseDot} />
        <Text style={styles.stockPulseText}>Live</Text>
      </View>
      <View style={styles.dealCopy}>
        <Text style={styles.dealTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.dealSubtitle} numberOfLines={1}>{item.discount || `Rs ${item.price}`}</Text>
      </View>
      <Pressable style={[styles.quickAdd, !canAdd && styles.quickExplore]} onPress={onAdd || onPress}>
        <Ionicons name={canAdd ? 'add' : 'search'} size={16} color={colors.surface} />
      </Pressable>
    </Pressable>
  );
}

function ProductPreview({ product, visible, onClose, onAdd }) {
  const canAdd = product?._id && !String(product._id).startsWith('dshops-');

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.productSheet}>
          <View style={styles.sheetHandle} />
          <Pressable style={styles.sheetClose} onPress={onClose}>
            <Ionicons name="close" size={20} color={colors.ink} />
          </Pressable>
          <Image source={{ uri: product?.images?.[0] }} style={styles.previewImage} />
          <Text style={styles.previewKicker}>{canAdd ? 'Verified local price' : 'Discovery preview'}</Text>
          <Text style={styles.previewTitle}>{product?.name}</Text>
          <Text style={styles.previewMeta}>
            {canAdd
              ? `Realtime stock: ${product?.stock ?? 0} available | Delivery in 10-18 min`
              : 'Tap explore to search real store inventory for this item.'}
          </Text>
          <View style={styles.previewRow}>
            <View>
              <Text style={styles.previewPrice}>Rs {product?.price}</Text>
              <Text style={styles.previewTrust}>{canAdd ? 'Secure one-tap checkout ready' : 'Search live stores nearby'}</Text>
            </View>
            <Pressable style={styles.previewAdd} onPress={onAdd}>
              <Ionicons name={canAdd ? 'bag-add' : 'search'} size={18} color={colors.surface} />
              <Text style={styles.previewAddText}>{canAdd ? 'Add' : 'Explore'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function SmartAssistantSheet({ visible, onClose, onSearch, onRefresh }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.aiBackdrop}>
        <View style={styles.aiSheet}>
          <View style={styles.aiOrb}>
            <Ionicons name="sparkles" size={30} color={colors.surface} />
          </View>
          <Text style={styles.aiTitle}>D Shops</Text>
          <Text style={styles.aiText}>
            I can find nearby stores, build a smart basket, compare essentials, and prepare checkout.
          </Text>
          <View style={styles.aiActions}>
            <Pressable style={styles.aiAction} onPress={() => onSearch('daily essentials')}>
              <Ionicons name="basket" size={18} color={colors.primary} />
              <Text style={styles.aiActionText}>Build basket</Text>
            </Pressable>
            <Pressable style={styles.aiAction} onPress={() => onSearch('fast delivery')}>
              <Ionicons name="flash" size={18} color={colors.primary} />
              <Text style={styles.aiActionText}>Fast delivery</Text>
            </Pressable>
            <Pressable style={styles.aiAction} onPress={onRefresh}>
              <Ionicons name="navigate" size={18} color={colors.primary} />
              <Text style={styles.aiActionText}>Scan nearby</Text>
            </Pressable>
          </View>
          <Pressable style={styles.aiClose} onPress={onClose}>
            <Text style={styles.aiCloseText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const shimmer = useRef(new Animated.Value(0)).current;
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState(null);

  useEffect(() => {
    loadNearby();
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1400, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const featuredProducts = useMemo(() => {
    const source = products.length ? products : curatedDeals;
    if (!activeCategory) return source.slice(0, 4);
    return source.filter((item) => item.category === activeCategory).slice(0, 4);
  }, [products, activeCategory]);

  const locationLabel = location.latitude === DEFAULT_LOCATION.latitude
    ? 'Select delivery location'
    : 'Delivering near you';

  const loadNearby = async () => {
    setLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      let coords = DEFAULT_LOCATION;
      if (permission.status === 'granted') {
        const current = await Location.getCurrentPositionAsync({});
        coords = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          latitudeDelta: 0.045,
          longitudeDelta: 0.045
        };
      }

      setLocation(coords);
      const data = await shopApi.nearby(coords);
      if (data.shops?.length) {
        setShops(data.shops);
        await selectShop(data.shops[0], { silent: true });
        return;
      }

      if (coords.latitude !== DEFAULT_LOCATION.latitude || coords.longitude !== DEFAULT_LOCATION.longitude) {
        const fallbackData = await shopApi.nearby({ ...DEFAULT_LOCATION, radiusKm: 50 });
        const fallbackShops = fallbackData.shops || [];
        setShops(fallbackShops);
        if (fallbackShops.length) await selectShop(fallbackShops[0], { silent: true });
      } else {
        setShops([]);
      }
    } catch (error) {
      Alert.alert('Could not load nearby shops', error.message);
    } finally {
      setLoading(false);
    }
  };

  const selectShop = async (shop, options = {}) => {
    setSelectedShop(shop);
    try {
      const data = await productApi.search({ shop: shop._id, limit: 20 });
      setProducts(data.items || []);
    } catch (error) {
      if (!options.silent) Alert.alert('Could not load products', error.message);
    }
  };

  const navigateSearch = (query = '', category = '') => {
    setAssistantOpen(false);
    navigation?.navigate?.('Search', { query, category });
  };

  const addProduct = (product) => {
    if (String(product?._id || '').startsWith('dshops-')) {
      navigateSearch(product.name);
      return;
    }

    if (!selectedShop && !product.shop) {
      Alert.alert('Select a store first', 'Tap a nearby shop or search live inventory before adding this item.');
      return;
    }

    dispatch(addToCart({ ...product, shop: selectedShop || product.shop }));
    setPreviewProduct(null);
  };

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadNearby} colors={[colors.primary]} />}
      withPadding={false}
      backgroundColor="#F6F8FB"
    >
      <View style={styles.header}>
        <View style={styles.headerGlow} />
        <View style={styles.headerTop}>
          <View style={styles.brandLockup}>
            <View style={styles.brandIcon}>
              <Ionicons name="sparkles" size={18} color={colors.surface} />
            </View>
            <View>
              <Text style={styles.brandName}>D Shops</Text>
              <Pressable style={styles.locationButton} onPress={loadNearby}>
                <Ionicons name="location" size={12} color={colors.cyan} />
                <Text style={styles.locationText} numberOfLines={1}>{locationLabel}</Text>
                <Ionicons name="chevron-down" size={12} color="#C4B5FD" />
              </Pressable>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.iconButton} onPress={() => setAssistantOpen(true)}>
              <Ionicons name="radio" size={19} color={colors.surface} />
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => navigation?.navigate?.('Cart')}>
              <Ionicons name="bag-handle-outline" size={19} color={colors.surface} />
            </Pressable>
          </View>
        </View>

        <Pressable style={styles.searchBar} onPress={() => navigateSearch()}>
          <Ionicons name="search" size={18} color="#C4B5FD" />
          <Text style={styles.searchPlaceholder}>Search groceries, shops, deals...</Text>
          <Pressable style={styles.voiceButton} onPress={() => setAssistantOpen(true)}>
            <Ionicons name="mic" size={16} color={colors.surface} />
          </Pressable>
        </Pressable>
      </View>

      <View style={styles.content}>
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=900' }}
          imageStyle={styles.heroImage}
          style={styles.hero}
        >
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <Text style={styles.heroEyebrow}>REALTIME HYPERLOCAL COMMERCE</Text>
            <Text style={styles.heroTitle}>Your city, intelligently shoppable</Text>
            <Text style={styles.heroSubtitle}>Find the fastest stores, live stock and delivery windows near you.</Text>
            <View style={styles.heroActions}>
              <Pressable style={styles.heroCta} onPress={() => navigateSearch('daily essentials')}>
                <Text style={styles.heroCtaText}>Start shopping</Text>
                <Ionicons name="arrow-forward" size={15} color={colors.ink} />
              </Pressable>
              <Pressable style={styles.heroSecondary} onPress={() => setAssistantOpen(true)}>
                <Ionicons name="sparkles" size={15} color={colors.surface} />
              </Pressable>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.livePanel}>
          <View style={styles.liveMetric}>
            <Ionicons name="partly-sunny" size={18} color={colors.accent} />
            <View>
              <Text style={styles.liveValue}>32C</Text>
              <Text style={styles.liveLabel}>Weather-aware picks</Text>
            </View>
          </View>
          <View style={styles.liveMetric}>
            <Ionicons name="bicycle" size={18} color={colors.secondary} />
            <View>
              <Text style={styles.liveValue}>10-18 min</Text>
              <Text style={styles.liveLabel}>Fastest delivery</Text>
            </View>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRail}>
          {categoryRail.map((item) => (
            <CategoryChip
              key={item.label}
              item={item}
              active={activeCategory === item.id}
              onPress={() => {
                setActiveCategory(item.id);
                if (item.id) navigateSearch('', item.id);
              }}
            />
          ))}
        </ScrollView>

        <View style={styles.offerRail}>
          {miniOffers.map((offer) => (
            <MiniOffer key={offer.title} offer={offer} onPress={() => navigateSearch(offer.query)} />
          ))}
        </View>

        <View style={styles.mapBand}>
          <SectionTitle
            title="Live market map"
            caption="Tap store pins to load orderable inventory"
            action="Refresh"
            onAction={loadNearby}
          />
          <FreeMap
            location={location}
            shops={shops}
            onSelectShop={(id) => {
              const shop = shops.find((entry) => entry._id === id);
              if (shop) selectShop(shop);
            }}
            style={styles.map}
          />
        </View>

        <View style={styles.surfaceBand}>
          <SectionTitle
            title="Flash deals"
            caption="Realtime deals ranked by speed, price and local demand"
            action="Search"
            onAction={() => navigateSearch('offers')}
          />
          <View style={styles.dealGrid}>
            {curatedDeals.map((item) => (
              <DealTile
                key={item._id}
                item={item}
                onPress={() => setPreviewProduct(item)}
                onAdd={String(item._id).startsWith('dshops-') ? undefined : () => addProduct(item)}
              />
            ))}
          </View>
        </View>

        <View style={styles.surfaceBand}>
          <SectionTitle
            title={selectedShop ? selectedShop.name : 'Personalized for you'}
            caption={selectedShop ? 'Live products from the selected shop' : 'Start with picked essentials'}
            action={selectedShop ? `${products.length} items` : 'Explore'}
            onAction={() => setAssistantOpen(true)}
          />
          <View style={styles.dealGrid}>
            {featuredProducts.map((item) => (
              <DealTile
                key={item._id}
                item={item}
                onPress={() => setPreviewProduct(item)}
                onAdd={String(item._id).startsWith('dshops-') ? undefined : () => addProduct(item)}
              />
            ))}
          </View>
        </View>

        <View style={styles.nearbySection}>
          <SectionTitle
            title="Nearby trusted stores"
            caption="Tap a store to load live products"
            action={shops.length ? `${shops.length} online` : 'Refresh'}
            onAction={loadNearby}
          />
          {shops.length ? (
            shops.map((shop) => (
              <ShopCard key={shop._id} shop={shop} onPress={() => selectShop(shop)} />
            ))
          ) : (
            <EmptyState
              title="No stores online yet"
              message="Pull to refresh or scan nearby stores."
            />
          )}
        </View>
      </View>

      <Pressable style={styles.floatingAi} onPress={() => setAssistantOpen(true)}>
        <Animated.View style={[styles.floatingAiGlow, { opacity: shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] }) }]} />
        <Ionicons name="sparkles" size={22} color={colors.surface} />
      </Pressable>

      <SmartAssistantSheet
        visible={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onSearch={(query) => navigateSearch(query)}
        onRefresh={() => {
          setAssistantOpen(false);
          loadNearby();
        }}
      />
      <ProductPreview
        visible={Boolean(previewProduct)}
        product={previewProduct}
        onClose={() => setPreviewProduct(null)}
        onAdd={() => previewProduct && addProduct(previewProduct)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutter,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: colors.midnight,
    overflow: 'hidden'
  },
  headerGlow: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(139,92,246,0.28)'
  },
  headerTop: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  brandLockup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 8
  },
  brandName: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: '900'
  },
  locationButton: {
    marginTop: 3,
    maxWidth: 220,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  locationText: {
    color: '#DDD6FE',
    fontSize: 12,
    fontWeight: '700'
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)'
  },
  searchBar: {
    marginTop: 14,
    minHeight: 50,
    borderRadius: 18,
    paddingLeft: 14,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)'
  },
  searchPlaceholder: {
    flex: 1,
    color: '#EDE9FE',
    fontSize: 13,
    fontWeight: '700'
  },
  voiceButton: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary
  },
  content: {
    paddingTop: 14,
    paddingBottom: 96
  },
  hero: {
    minHeight: 198,
    marginHorizontal: spacing.gutter,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: colors.primary
  },
  heroImage: {
    borderRadius: 24
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,10,31,0.62)'
  },
  heroContent: {
    flex: 1,
    maxWidth: '78%',
    padding: 18,
    justifyContent: 'center'
  },
  heroEyebrow: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    overflow: 'hidden',
    color: '#FDE68A',
    backgroundColor: 'rgba(245,158,11,0.24)',
    fontSize: 9,
    fontWeight: '900'
  },
  heroTitle: {
    marginTop: 10,
    color: colors.surface,
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '900'
  },
  heroSubtitle: {
    marginTop: 7,
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700'
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 15
  },
  heroCta: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDE68A'
  },
  heroCtaText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900'
  },
  heroSecondary: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  livePanel: {
    marginHorizontal: spacing.gutter,
    marginTop: -18,
    minHeight: 74,
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 8
  },
  liveMetric: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9
  },
  liveValue: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '900'
  },
  liveLabel: {
    color: colors.slate,
    fontSize: 10,
    fontWeight: '700'
  },
  categoryRail: {
    paddingHorizontal: spacing.gutter,
    paddingTop: 16,
    gap: 10
  },
  categoryChip: {
    width: 82,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: 18
  },
  categoryChipActive: {
    backgroundColor: colors.surface,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)'
  },
  categoryLabel: {
    marginTop: 7,
    color: colors.ink,
    fontSize: 11,
    fontWeight: '800'
  },
  categoryLabelActive: {
    color: colors.primaryDark
  },
  offerRail: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.gutter,
    paddingTop: 16
  },
  miniOffer: {
    flex: 1,
    minHeight: 132,
    borderRadius: 18,
    padding: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)'
  },
  miniOfferText: {
    minHeight: 48
  },
  miniOfferTitle: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900'
  },
  miniOfferSubtitle: {
    marginTop: 3,
    color: colors.slate,
    fontSize: 10,
    fontWeight: '700'
  },
  miniOfferImage: {
    alignSelf: 'flex-end',
    width: 64,
    height: 58,
    borderRadius: 14,
    backgroundColor: colors.surface
  },
  surfaceBand: {
    marginHorizontal: spacing.gutter,
    marginTop: 16,
    padding: 12,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  sectionHeader: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  sectionTitleBlock: {
    flex: 1,
    paddingRight: 8
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '900'
  },
  sectionCaption: {
    marginTop: 2,
    color: colors.slate,
    fontSize: 11,
    fontWeight: '700'
  },
  textAction: {
    minHeight: 30,
    paddingLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  textActionLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900'
  },
  dealGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  dealTile: {
    width: '48.3%',
    minHeight: 176,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border
  },
  dealImage: {
    width: '100%',
    height: 112,
    backgroundColor: colors.background
  },
  stockPulse: {
    position: 'absolute',
    left: 8,
    top: 8,
    minHeight: 22,
    paddingHorizontal: 7,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8,10,31,0.76)'
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.secondary
  },
  stockPulseText: {
    color: colors.surface,
    fontSize: 9,
    fontWeight: '900'
  },
  dealCopy: {
    paddingHorizontal: 9,
    paddingVertical: 9,
    paddingRight: 38
  },
  dealTitle: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900'
  },
  dealSubtitle: {
    marginTop: 3,
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '800'
  },
  quickAdd: {
    position: 'absolute',
    right: 8,
    bottom: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary
  },
  quickExplore: {
    backgroundColor: colors.midnight
  },
  mapBand: {
    marginHorizontal: spacing.gutter,
    marginTop: 16,
    padding: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  map: {
    height: 218,
    borderRadius: 16
  },
  nearbySection: {
    paddingHorizontal: spacing.gutter,
    paddingTop: 16
  },
  floatingAi: {
    position: 'absolute',
    right: 18,
    bottom: 96,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 18,
    elevation: 12
  },
  floatingAiGlow: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(139,92,246,0.35)'
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(8,10,31,0.55)'
  },
  productSheet: {
    minHeight: 520,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 18,
    backgroundColor: colors.surface
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 46,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 12
  },
  sheetClose: {
    position: 'absolute',
    right: 18,
    top: 18,
    zIndex: 2,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background
  },
  previewImage: {
    height: 230,
    borderRadius: 24,
    backgroundColor: colors.background
  },
  previewKicker: {
    marginTop: 18,
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase'
  },
  previewTitle: {
    marginTop: 5,
    color: colors.ink,
    fontSize: 26,
    fontWeight: '900'
  },
  previewMeta: {
    marginTop: 8,
    color: colors.slate,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700'
  },
  previewRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  previewPrice: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900'
  },
  previewTrust: {
    marginTop: 3,
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '800'
  },
  previewAdd: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.primary
  },
  previewAddText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900'
  },
  aiBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
    backgroundColor: 'rgba(8,10,31,0.76)'
  },
  aiSheet: {
    width: '100%',
    borderRadius: 32,
    padding: 22,
    backgroundColor: colors.surface
  },
  aiOrb: {
    width: 64,
    height: 64,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10
  },
  aiTitle: {
    marginTop: 16,
    color: colors.ink,
    fontSize: 26,
    fontWeight: '900'
  },
  aiText: {
    marginTop: 8,
    color: colors.slate,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700'
  },
  aiActions: {
    marginTop: 18,
    gap: 10
  },
  aiAction: {
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border
  },
  aiActionText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '900'
  },
  aiClose: {
    marginTop: 16,
    minHeight: 50,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.midnight
  },
  aiCloseText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900'
  }
});
