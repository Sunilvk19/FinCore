import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Textarea } from "../../components/ui";
import { useProfile } from "../../hooks/useProfile";
import { createMyProfile, updateMyProfile } from "../../services/customerService";
import { getErrorMessage } from "../../utils/errors";
import { formatDate } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

const toForm = (p) => ({
  firstName: p?.firstName ?? "",
  lastName: p?.lastName ?? "",
  phoneNumber: p?.phoneNumber ?? "",
  dateOfBirth: p?.dateOfBirth ?? "",
  address: p?.address ?? "",
});

const ProfileForm = ({ profile, reloadProfile, firstTime }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => toForm(profile));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const isNew = !profile;

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
    setSuccess("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return setError("First name and last name are required.");

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phoneNumber: form.phoneNumber.trim() || null,
      dateOfBirth: form.dateOfBirth || null,
      address: form.address.trim() || null,
    };

    setSaving(true);
    try {
      if (isNew) await createMyProfile(payload);
      else await updateMyProfile(payload);
      await reloadProfile();
      if (isNew) navigate("/dashboard", { replace: true });
      else setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Could not save your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={isNew ? "Complete your profile" : "My profile"}
        subtitle={isNew ? "Tell us a little about yourself to get started." : "Keep your personal details up to date."}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <form onSubmit={onSubmit} className="space-y-4">
            {firstTime && isNew && <Alert type="info">Welcome! Please create your profile before using FinCore.</Alert>}
            <Alert>{error}</Alert>
            <Alert type="success">{success}</Alert>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name"><Input name="firstName" value={form.firstName} onChange={onChange} maxLength={100} required /></Field>
              <Field label="Last name"><Input name="lastName" value={form.lastName} onChange={onChange} maxLength={100} required /></Field>
              <Field label="Phone number"><Input name="phoneNumber" value={form.phoneNumber} onChange={onChange} maxLength={20} placeholder="+91 98765 43210" /></Field>
              <Field label="Date of birth"><Input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={onChange} max={new Date().toISOString().slice(0, 10)} /></Field>
            </div>
            <Field label="Address"><Textarea name="address" value={form.address} onChange={onChange} rows={3} maxLength={500} /></Field>
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>{isNew ? "Create profile" : "Save changes"}</Button>
            </div>
          </form>
        </Card>

        {profile && (
          <Card className="h-fit space-y-3 p-6 text-sm">
            <h2 className="font-semibold text-slate-900">Account details</h2>
            <Row label="Status"><Badge tone={profile.status === "ACTIVE" ? "green" : "amber"}>{profile.status}</Badge></Row>
            <Row label="Currency">{profile.preferredCurrency}</Row>
            <Row label="Time zone">{profile.timeZone}</Row>
            <Row label="Member since">{formatDate(profile.createdAt)}</Row>
          </Card>
        )}
      </div>
    </>
  );
};

const Row = ({ label, children }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-slate-500">{label}</span>
    <span className="font-medium text-slate-800">{children}</span>
  </div>
);

const Profile = () => {
  const { profile, reloadProfile } = useProfile();
  const { user } = useAuth();
  const location = useLocation();
  // `key` resets the form whenever a different profile record is loaded.
  return <ProfileForm key={profile?.id ?? `new-${user?.id}`} profile={profile} reloadProfile={reloadProfile} firstTime={location.state?.firstTime} />;
};

export default Profile;
