import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import { PaketRental, PengalamanItem, SkillItem } from "../types/rental";

import {
  DAFTAR_PAKET,
  PENGALAMAN_DATA,
  PROFILE_DATA,
  SKILLS_DATA,
} from "../constants/rental";

import { profileStyles, rentalHeaderStyles as styles } from "../styles/rental";

import { BerandaRental } from "../features/rental/BerandaRental";

import BookingForm, { BookingData } from "../components/BookingForm";

import BookingResult from "../components/BookingResult";
import { useRental } from "../context/RentalContext";
