import { Redirect } from 'expo-router';

// ponytail: always starts at onboarding; once sessions are stored (e.g. expo-secure-store), send signed-in users to /home.
export default function Index() {
  return <Redirect href="/onboarding" />;
}
