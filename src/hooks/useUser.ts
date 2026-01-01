import { useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAppStore, initializeAnonymousId } from "../stores/useAppStore";

export function useUser() {
  const anonymousId = useAppStore((s) => s.anonymousId);
  const userId = useAppStore((s) => s.userId);
  const onboarded = useAppStore((s) => s.onboarded);
  const setUserId = useAppStore((s) => s.setUserId);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const getOrCreate = useMutation(api.users.getOrCreate);

  // Initialize anonymous ID on mount
  useEffect(() => {
    initializeAnonymousId();
  }, []);

  // Get or create user when anonymousId is available
  useEffect(() => {
    if (anonymousId && !userId) {
      getOrCreate({ anonymousId }).then((id) => {
        setUserId(id);
      });
    }
  }, [anonymousId, userId, getOrCreate, setUserId]);

  // Fetch user data to check onboarding status
  const userData = useQuery(
    api.users.getWithProfile,
    userId ? { userId } : "skip"
  );

  // Sync onboarding status from server
  useEffect(() => {
    if (userData?.user?.onboarded && !onboarded) {
      setOnboarded(true);
    }
  }, [userData?.user?.onboarded, onboarded, setOnboarded]);

  return {
    anonymousId,
    userId,
    user: userData?.user,
    profile: userData?.profile,
    onboarded: userData?.user?.onboarded ?? onboarded,
    isLoading: !userId || userData === undefined,
  };
}
