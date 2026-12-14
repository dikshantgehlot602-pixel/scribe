
import { useSearchParams } from "react-router-dom";
import ProfileCard from "../components/ProfileCard";
import "./ProfileCardView.css";

const ProfileCardView = () => {
  const [searchParams] = useSearchParams();

  const profile = {
    name: searchParams.get("name") || "",
    role: searchParams.get("role") || "",
    link: searchParams.get("link") || "",
  };

  return (
    <div className="public-profile-page">
      <div className="public-profile-page__heading">
        <h1>Shared Profile</h1>
        <p>Someone shared their profile with you.</p>
      </div>

      <ProfileCard profile={profile} />
    </div>
  );
};

export default ProfileCardView;
