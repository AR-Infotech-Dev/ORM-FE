import { useAuth } from "@auth/components/AuthProvider";
import { ProfileDetailsPanel } from "./components/ProfileDetailsPanel";
import { ProfileHero } from "./components/ProfileHero";
import { ProfilePasswordPanel } from "./components/ProfilePasswordPanel";
import { useUserProfile } from "./hooks/useUserProfile";

function UserProfilePage() {
  const { authSession, login } = useAuth();
  const {
    profile,
    passwordForm,
    loading,
    saving,
    changingPassword,
    visiblePasswords,
    handleChange,
    handleSave,
    handlePasswordChange,
    togglePasswordVisibility,
    handleChangePassword,
  } = useUserProfile({ authSession, login });

  return (
    <section className="user-profile-page">
      <ProfileHero
        profile={profile}
        loading={loading}
        saving={saving}
        onSave={handleSave}
      />

      <div className="grid grid-cols-5 grid-rows-5 gap-4">
        <div className="col-span-3 row-span-5">
          <ProfileDetailsPanel
            profile={profile}
            onChange={handleChange}
          />
        </div>
        <div className="col-span-2 row-span-5 col-start-4">
          <ProfilePasswordPanel
            passwordForm={passwordForm}
            visiblePasswords={visiblePasswords}
            changingPassword={changingPassword}
            onPasswordChange={handlePasswordChange}
            onTogglePasswordVisibility={togglePasswordVisibility}
            onChangePassword={handleChangePassword}
          />
        </div>
      </div>


    </section>
  );
}

export default UserProfilePage;
