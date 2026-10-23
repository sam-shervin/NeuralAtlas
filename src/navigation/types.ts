import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { TopicId } from '@/data/topics';

export type RootStackParamList = {
  Home: undefined;
  Topic: { id: TopicId };
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
