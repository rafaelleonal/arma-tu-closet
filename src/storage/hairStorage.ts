import AsyncStorage from '@react-native-async-storage/async-storage';
import { hairLibrary } from './hairIdeas';

export const hairStorage = hairLibrary(AsyncStorage);
