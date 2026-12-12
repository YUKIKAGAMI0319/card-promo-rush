import { router, type Href } from 'expo-router';

export function safeGoBack(fallback: Href = '/'): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(fallback);
  }
}
