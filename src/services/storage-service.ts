import supabase from '@/lib/supabase';
import type { ApiResponse } from '@/types';

type StorageBucket = 'resumes' | 'avatars' | 'assignments' | 'logos';

interface UploadResult {
  url: string;
  path: string;
}

export async function uploadFile(
  bucket: StorageBucket,
  file: File,
  userId: string,
  customPath?: string
): Promise<ApiResponse<UploadResult>> {
  const fileExt = file.name.split('.').pop();
  const fileName = customPath || `${userId}/${Date.now()}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    return { data: null, error: error.message, success: false };
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return {
    data: {
      url: urlData.publicUrl,
      path: data.path,
    },
    error: null,
    success: true,
  };
}

export async function uploadResume(
  file: File,
  userId: string
): Promise<ApiResponse<UploadResult>> {
  // Validate file type
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (!allowedTypes.includes(file.type)) {
    return { data: null, error: 'Only PDF and Word documents are allowed', success: false };
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return { data: null, error: 'File size must be less than 5MB', success: false };
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/resume.${fileExt}`;

  return uploadFile('resumes', file, userId, fileName);
}

export async function uploadAvatar(
  file: File,
  userId: string
): Promise<ApiResponse<UploadResult>> {
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return { data: null, error: 'Only image files (JPEG, PNG, WebP, GIF) are allowed', success: false };
  }

  // Validate file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    return { data: null, error: 'File size must be less than 2MB', success: false };
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/avatar.${fileExt}`;

  return uploadFile('avatars', file, userId, fileName);
}

export async function uploadCompanyLogo(
  file: File,
  userId: string
): Promise<ApiResponse<UploadResult>> {
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!allowedTypes.includes(file.type)) {
    return { data: null, error: 'Only image files (JPEG, PNG, WebP, SVG) are allowed', success: false };
  }

  // Validate file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    return { data: null, error: 'File size must be less than 2MB', success: false };
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/logo.${fileExt}`;

  return uploadFile('logos', file, userId, fileName);
}

export async function uploadAssignmentFile(
  file: File,
  userId: string,
  assignmentId: string
): Promise<ApiResponse<UploadResult>> {
  // Validate file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return { data: null, error: 'File size must be less than 10MB', success: false };
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${assignmentId}/${userId}/${Date.now()}.${fileExt}`;

  return uploadFile('assignments', file, userId, fileName);
}

export async function deleteFile(
  bucket: StorageBucket,
  path: string
): Promise<ApiResponse<null>> {
  const { error } = await supabase.storage.from(bucket).remove([path]);

  return { data: null, error: error?.message || null, success: !error };
}

export async function getSignedUrl(
  bucket: StorageBucket,
  path: string,
  expiresIn: number = 3600
): Promise<ApiResponse<string>> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  return { data: data?.signedUrl || null, error: error?.message || null, success: !error };
}

export function getPublicUrl(bucket: StorageBucket, path: string): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
