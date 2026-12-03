/*
 * Hook: resolve the current authenticated user's student record (if any).
 */

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { getStudentByUserId, getStudentById } from '@/services/students';
import type { Student } from '@/types';

export function useStudent() {
  const { user, profile } = useAuth();
  const userId = user?.id ?? null;
  // Prefer the student_id stored on the profile; fall back to lookup by user_id.
  const linkedStudentId = profile?.student_id ?? null;

  const query = useQuery<Student | null>({
    queryKey: ['current-student', userId, linkedStudentId],
    enabled: !!userId,
    queryFn: async () => {
      if (linkedStudentId) {
        const { data } = await getStudentById(linkedStudentId);
        if (data) return data;
      }
      const { data } = await getStudentByUserId(userId!);
      return data;
    },
  });

  return {
    student: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
