import { useOutletContext } from "react-router-dom";

/** Customer profile loaded by <ProtectedLayout>. `profile` is null until the user creates one. */
export const useProfile = () => useOutletContext();
