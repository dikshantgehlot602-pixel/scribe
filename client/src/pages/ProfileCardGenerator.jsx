
import { useState } from "react";
import ProfileCard from "../components/ProfileCard";
import "./ProfileCardGenerator.css";

const ProfileCardGenerator = () => {
  const [formData, setFormData] = useState({
    name: "Dikshant Gehlot",
    role: "Full Stack Developer",
    link: "https://github.com/dikshantgehlot602-pixel",
  });

  const [generated, setGenerated] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setGenerated(false);
    setShareUrl("");
    setCopyMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setGenerated(true);
  };

  const handleGenerateShareLink = () => {
    const url = new URL(
      "/profile-card/view",
      window.location.origin
    );

    url.searchParams.set("name", formData.name);
    url.searchParams.set("role", formData.role);
    url.searchParams.set("link", formData.link);

    setShareUrl(url.toString());
    setCopyMessage("");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyMessage("Share link copied successfully!");
    } catch (error) {
      setCopyMessage(
        "Automatic copying failed. Please copy the link manually."
      );
    }
  };

  return (
    <div className="profile-generator">
      <div className="profile-generator__heading">
        <h1>Profile Card Generator</h1>
        <p>
          Create a profile card and share it with anyone.
        </p>
      </div>

      <div className="profile-generator__layout">
        <section className="profile-generator__form-section">
          <h2>Your Information</h2>

          <form
            onSubmit={handleSubmit}
            className="profile-generator__form"
          >
            <div className="profile-generator__field">
              <label htmlFor="profile-name">Name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="profile-generator__field">
              <label htmlFor="profile-role">Role</label>
              <input
                id="profile-role"
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="Enter your professional role"
              />
            </div>

            <div className="profile-generator__field">
              <label htmlFor="profile-link">Link</label>
              <input
                id="profile-link"
                type="text"
                name="link"
                value={formData.link}
                onChange={handleChange}
                placeholder="Enter your website or profile link"
              />
            </div>

            <button
              type="submit"
              className="profile-generator__button"
            >
              Generate Card
            </button>

            {generated && (
              <p
                className="profile-generator__success"
                role="status"
              >
                Your profile card is ready!
              </p>
            )}
          </form>
        </section>

        <section className="profile-generator__preview-section">
          <h2>Live Preview</h2>

          <div className="profile-generator__preview">
            <ProfileCard profile={formData} />
          </div>

          <div className="profile-generator__share">
            <button
              type="button"
              className="profile-generator__button"
              onClick={handleGenerateShareLink}
            >
              Generate Share Link
            </button>

            {shareUrl && (
              <div className="profile-generator__share-result">
                <label htmlFor="generated-share-url">
                  Your Public Share URL
                </label>

                <input
                  id="generated-share-url"
                  type="text"
                  value={shareUrl}
                  readOnly
                />

                <button
                  type="button"
                  className="profile-generator__copy-button"
                  onClick={handleCopyLink}
                >
                  Copy Link
                </button>

                {copyMessage && (
                  <p role="status">
                    {copyMessage}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Edge Case Test Results */}
      <section className="profile-generator__test-section">
        <h2>Edge Case Test Results</h2>

        <p className="profile-generator__test-description">
          The following edge cases were tested to verify
          that the profile card handles different inputs correctly.
        </p>

        <div className="profile-generator__table-wrapper">
          <table className="profile-generator__test-table">
            <thead>
              <tr>
                <th>Test Case</th>
                <th>Result</th>
                <th>Observed Behavior</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>80-character name</td>
                <td>
                  <span className="test-status">Pass</span>
                </td>
                <td>
                  Long name wraps without breaking the card layout.
                </td>
              </tr>

              <tr>
                <td>Blank role</td>
                <td>
                  <span className="test-status">Pass</span>
                </td>
                <td>
                  Empty role row is hidden.
                </td>
              </tr>

              <tr>
                <td>Invalid link (banana)</td>
                <td>
                  <span className="test-status">Pass</span>
                </td>
                <td>
                  Card handles the input without crashing.
                </td>
              </tr>

              <tr>
                <td>Devanagari name</td>
                <td>
                  <span className="test-status">Pass</span>
                </td>
                <td>
                  Devanagari text displays correctly.
                </td>
              </tr>

              <tr>
                <td>Tamil name</td>
                <td>
                  <span className="test-status">Pass</span>
                </td>
                <td>
                  Tamil text displays correctly.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ProfileCardGenerator;
