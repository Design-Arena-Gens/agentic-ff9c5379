import { ProfileScreen } from "./profile-screen";

type ProfilePageProps = {
  params: { username: string };
};

export default function ProfilePage({ params }: ProfilePageProps) {
  return <ProfileScreen username={decodeURIComponent(params.username)} />;
}
