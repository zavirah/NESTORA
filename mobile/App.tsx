import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";

const API_BASE_URL = "http://192.168.0.107:5000";

const COLORS = {
  background: "#F8F6F1",
  white: "#FFFFFF",
  dark: "#24231F",
  muted: "#89877F",
  bronze: "#A78359",
  border: "#E9E5DC",
};

type Property = {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  property_type: string;
  image_url: string | null;
  status: string;
};

export default function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/properties`);

      if (!response.ok) {
        throw new Error("Unable to retrieve properties.");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Something went wrong.");
      }

      setProperties(result.data || []);
    } catch (err) {
      console.error("Property fetching error:", err);

      setError(
        "We couldn't connect to NESTORA. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const matchesSearch =
        property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.location.toLowerCase().includes(searchQuery.toLowerCase());

      const type = property.property_type.toLowerCase();

      const matchesCategory =
        activeCategory === "All" ||
        (activeCategory === "Houses" && type.includes("house")) ||
        (activeCategory === "Apartments" && type.includes("apartment")) ||
        (activeCategory === "Villas" && type.includes("villa")) ||
        (activeCategory === "Land" && type.includes("land"));

      return matchesSearch && matchesCategory;
    });
  }, [properties, searchQuery, activeCategory]);

  const formatPrice = (price: number) => {
    return `₦${Number(price).toLocaleString("en-NG")}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>NESTORA</Text>
              <Text style={styles.tagline}>YOUR SPACE. YOUR STORY.</Text>
            </View>

            <TouchableOpacity style={styles.profileButton}>
              <Text style={styles.profileIcon}>JD</Text>
            </TouchableOpacity>
          </View>

          {/* INTRODUCTION */}
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>
              DISCOVER YOUR NEXT ADDRESS
            </Text>

            <Text style={styles.heading}>
              Find a place{"\n"}to call{" "}
              <Text style={styles.italic}>home.</Text>
            </Text>

            <Text style={styles.description}>
              Thoughtfully selected properties for the way you want to live.
            </Text>
          </View>

          {/* SEARCH */}
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>

            <TextInput
              placeholder="Search location or property..."
              placeholderTextColor="#99958D"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setSearchQuery("")}
            >
              <Text style={styles.filterText}>×</Text>
            </TouchableOpacity>
          </View>

          {/* CATEGORIES */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore properties</Text>
            <Text style={styles.smallLabel}>VIEW ALL →</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            <View style={styles.categories}>
              {["All", "Houses", "Apartments", "Villas", "Land"].map(
                (category) => (
                  <TouchableOpacity
                    key={category}
                    onPress={() => setActiveCategory(category)}
                    style={[
                      styles.category,
                      activeCategory === category &&
                        styles.activeCategory,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        activeCategory === category &&
                          styles.activeCategoryText,
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </ScrollView>

          {/* FEATURED PROPERTIES */}
          <View style={styles.featuredHeader}>
            <View>
              <Text style={styles.eyebrow}>HANDPICKED FOR YOU</Text>
              <Text style={styles.sectionTitle}>
                Featured residences
              </Text>
            </View>

            <Text style={styles.smallLabel}>
              {loading
                ? "LOADING..."
                : `${filteredProperties.length
                    .toString()
                    .padStart(2, "0")} LISTINGS`}
            </Text>
          </View>

          {/* LOADING STATE */}
          {loading && (
            <View style={styles.stateContainer}>
              <ActivityIndicator
                size="large"
                color={COLORS.bronze}
              />
              <Text style={styles.stateText}>
                Discovering beautiful spaces...
              </Text>
            </View>
          )}

          {/* ERROR STATE */}
          {!loading && error !== "" && (
            <View style={styles.stateContainer}>
              <Text style={styles.stateTitle}>
                Something went wrong
              </Text>

              <Text style={styles.stateText}>{error}</Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={fetchProperties}
              >
                <Text style={styles.retryText}>TRY AGAIN</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* EMPTY STATE */}
          {!loading &&
            error === "" &&
            filteredProperties.length === 0 && (
              <View style={styles.stateContainer}>
                <Text style={styles.stateTitle}>
                  No properties found
                </Text>

                <Text style={styles.stateText}>
                  Try another search or explore a different category.
                </Text>
              </View>
            )}

          {/* PROPERTY LIST */}
          {!loading &&
            error === "" &&
            filteredProperties.map((property) => (
              <TouchableOpacity
                key={property.id}
                style={styles.propertyCard}
                activeOpacity={0.9}
              >
                <View style={styles.imageContainer}>
                  {property.image_url ? (
                    <Image
                      source={{ uri: property.image_url }}
                      style={styles.propertyImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={styles.stateText}>
                        Image unavailable
                      </Text>
                    </View>
                  )}

                  <View style={styles.imageBadge}>
                    <Text style={styles.imageBadgeText}>
                      FOR SALE
                    </Text>
                  </View>

                  <TouchableOpacity style={styles.favoriteButton}>
                    <Text style={styles.favoriteText}>♡</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.propertyDetails}>
                  <Text style={styles.propertyLocation}>
                    {property.location.toUpperCase()}
                  </Text>

                  <Text style={styles.propertyName}>
                    {property.title}
                  </Text>

                  <Text style={styles.propertyDescription}>
                    {property.description}
                  </Text>

                  <View style={styles.propertyFooter}>
                    <Text style={styles.featureText}>
                      {property.property_type}
                    </Text>

                    <Text style={styles.price}>
                      {formatPrice(property.price)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerBrand}>NESTORA.</Text>

            <Text style={styles.footerText}>
              A better way to find where you belong.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        {[
          ["⌂", "Home"],
          ["⌕", "Explore"],
          ["♡", "Saved"],
          ["◯", "Profile"],
        ].map(([icon, label]) => (
          <TouchableOpacity key={label} style={styles.navItem}>
            <Text
              style={[
                styles.navIcon,
                label === "Home" && styles.activeNav,
              ]}
            >
              {icon}
            </Text>

            <Text
              style={[
                styles.navLabel,
                label === "Home" && styles.activeNav,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: 22,
    paddingTop: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 5,
    color: COLORS.dark,
  },
  tagline: {
    fontSize: 8,
    letterSpacing: 2.5,
    color: COLORS.bronze,
    marginTop: 4,
  },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 25,
    backgroundColor: "#E9E2D6",
    justifyContent: "center",
    alignItems: "center",
  },
  profileIcon: {
    fontWeight: "700",
    color: COLORS.dark,
  },
  intro: {
    marginTop: 43,
    marginBottom: 25,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    color: COLORS.bronze,
    fontWeight: "700",
    marginBottom: 12,
  },
  heading: {
    fontSize: 43,
    lineHeight: 51,
    color: COLORS.dark,
    fontWeight: "700",
  },
  italic: {
    color: COLORS.bronze,
    fontStyle: "italic",
  },
  description: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 280,
  },
  searchBox: {
    height: 57,
    backgroundColor: COLORS.white,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {
    fontSize: 26,
    color: COLORS.bronze,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    marginLeft: 10,
    color: COLORS.dark,
  },
  filterButton: {
    backgroundColor: COLORS.dark,
    width: 35,
    height: 35,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  filterText: {
    color: COLORS.white,
    fontSize: 23,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 34,
    marginBottom: 17,
  },
  sectionTitle: {
    fontSize: 19,
    color: COLORS.dark,
    fontWeight: "700",
  },
  smallLabel: {
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.bronze,
    fontWeight: "700",
  },
  categories: {
    flexDirection: "row",
    gap: 9,
  },
  category: {
    paddingHorizontal: 19,
    paddingVertical: 11,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeCategory: {
    backgroundColor: COLORS.dark,
    borderColor: COLORS.dark,
  },
  categoryText: {
    fontSize: 11,
    color: COLORS.muted,
  },
  activeCategoryText: {
    color: COLORS.white,
    fontWeight: "600",
  },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 36,
    marginBottom: 18,
  },
  propertyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageContainer: {
    height: 205,
    position: "relative",
  },
  propertyImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: "#E9E5DC",
    justifyContent: "center",
    alignItems: "center",
  },
  imageBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 3,
  },
  imageBadgeText: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: COLORS.dark,
    fontWeight: "700",
  },
  favoriteButton: {
    position: "absolute",
    right: 14,
    top: 12,
    backgroundColor: COLORS.white,
    width: 35,
    height: 35,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteText: {
    fontSize: 23,
    color: COLORS.dark,
  },
  propertyDetails: {
    padding: 16,
  },
  propertyLocation: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: COLORS.bronze,
    fontWeight: "700",
  },
  propertyName: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.dark,
    marginTop: 8,
  },
  propertyDescription: {
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: 8,
  },
  propertyFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  featureText: {
    color: COLORS.muted,
    fontSize: 11,
  },
  price: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.dark,
  },
  stateContainer: {
    padding: 30,
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
    textAlign: "center",
    marginBottom: 8,
  },
  stateText: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 10,
  },
  retryButton: {
    backgroundColor: COLORS.dark,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 6,
    marginTop: 18,
  },
  retryText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  footer: {
    marginTop: 15,
    marginBottom: 35,
    paddingVertical: 25,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
  },
  footerBrand: {
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: "800",
    color: COLORS.dark,
  },
  footerText: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 8,
  },
  bottomNav: {
    height: 68,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: {
    alignItems: "center",
    gap: 3,
  },
  navIcon: {
    fontSize: 21,
    color: COLORS.muted,
  },
  navLabel: {
    fontSize: 9,
    color: COLORS.muted,
  },
  activeNav: {
    color: COLORS.bronze,
    fontWeight: "700",
  },
});