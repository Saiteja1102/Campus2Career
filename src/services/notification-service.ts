import supabase from '@/lib/supabase';
import type { Notification, NotificationType, ApiResponse, PaginatedResponse } from '@/types';

export async function createNotification(
  data: Omit<Notification, 'id' | 'created_at' | 'is_read'>
): Promise<ApiResponse<Notification>> {
  const { data: notification, error } = await supabase
    .from('notifications')
    .insert({ ...data, is_read: false })
    .select()
    .single();

  return { data: notification, error: error?.message || null, success: !error };
}

export async function getNotificationsByUser(
  userId: string,
  page: number = 1,
  perPage: number = 20,
  unreadOnly: boolean = false
): Promise<PaginatedResponse<Notification>> {
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  let query = supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  const total = count || 0;

  return {
    data: data || [],
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  };
}

export async function getUnreadCount(userId: string): Promise<number> {
  const { count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  return count || 0;
}

export async function markAsRead(id: string): Promise<ApiResponse<Notification>> {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .select()
    .single();

  return { data, error: error?.message || null, success: !error };
}

export async function markAllAsRead(userId: string): Promise<ApiResponse<null>> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  return { data: null, error: error?.message || null, success: !error };
}

export async function deleteNotification(id: string): Promise<ApiResponse<null>> {
  const { error } = await supabase.from('notifications').delete().eq('id', id);
  return { data: null, error: error?.message || null, success: !error };
}

export async function deleteAllNotifications(userId: string): Promise<ApiResponse<null>> {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('user_id', userId);

  return { data: null, error: error?.message || null, success: !error };
}

// Helper functions to create specific notification types

export async function notifyApplicationUpdate(
  userId: string,
  internshipTitle: string,
  status: string,
  internshipId: string
): Promise<ApiResponse<Notification>> {
  const statusMessages: Record<string, string> = {
    reviewed: 'Your application has been reviewed',
    shortlisted: '🎉 Congratulations! You have been shortlisted',
    accepted: '🎉 Amazing news! Your application has been accepted',
    rejected: 'Your application was not selected this time',
  };

  return createNotification({
    user_id: userId,
    type: 'application_update',
    title: `Application Update: ${internshipTitle}`,
    message: statusMessages[status] || `Your application status changed to ${status}`,
    action_url: `/internships/${internshipId}`,
  });
}

export async function notifyNewInternship(
  userId: string,
  internshipTitle: string,
  companyName: string,
  internshipId: string
): Promise<ApiResponse<Notification>> {
  return createNotification({
    user_id: userId,
    type: 'new_internship',
    title: 'New Internship Match',
    message: `${companyName} posted "${internshipTitle}" matching your profile`,
    action_url: `/internships/${internshipId}`,
  });
}

export async function notifyAssignment(
  userId: string,
  assignmentTitle: string,
  dueDate: string,
  assignmentId: string
): Promise<ApiResponse<Notification>> {
  return createNotification({
    user_id: userId,
    type: 'assignment_alert',
    title: 'New Assignment',
    message: `You have a new assignment: "${assignmentTitle}" due ${new Date(dueDate).toLocaleDateString()}`,
    action_url: `/dashboard/student/assignments/${assignmentId}`,
  });
}

export async function notifyNewApplicant(
  companyUserId: string,
  studentName: string,
  internshipTitle: string,
  applicationId: string
): Promise<ApiResponse<Notification>> {
  return createNotification({
    user_id: companyUserId,
    type: 'application_update',
    title: 'New Application Received',
    message: `${studentName} applied for "${internshipTitle}"`,
    action_url: `/dashboard/company/applicants?application=${applicationId}`,
  });
}

export async function notifySystem(
  userId: string,
  title: string,
  message: string,
  actionUrl?: string
): Promise<ApiResponse<Notification>> {
  return createNotification({
    user_id: userId,
    type: 'system',
    title,
    message,
    action_url: actionUrl,
  });
}
