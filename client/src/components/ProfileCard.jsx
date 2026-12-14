
import "./ProfileCard.css";

const ProfileCard = ({ profile = {} }) => {
  return (
    <article className="profile-card">
      <div className="profile-card__header">
        <span className="profile-card__badge">PROFILE CARD</span>
      </div>

      <div className="profile-card__content">
        <h2 className="profile-card__name">
          {profile.name || "Your Name"}
        </h2>

        {profile.role?.trim() && (
          <p className="profile-card__role">
            {profile.role}
          </p>
        )}

        {profile.link?.trim() && (
          <a
            className="profile-card__link"
            href={
              /^https?:\/\//i.test(profile.link)
                ? profile.link
                : `https://${profile.link}`
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            {profile.link}
          </a>
        )}
      </div>

      <div className="profile-card__footer">
        <span>Created with Scribe</span>
      </div>
    </article>
  );
};

export default ProfileCard;
