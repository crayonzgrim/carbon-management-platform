import {
  activities as seedActivities,
  companies as seedCompanies,
  emissionFactors as seedEmissionFactors,
  posts as seedPosts
} from '@/data/seed';
import { delay, maybeThrowError, nextId } from '@/lib/api-utils';
import type { Activity, Company, EmissionFactor, Post } from '@/types/domain';

// ─── In-memory store ─────────────────────────────────────────────────────────
// mutable state (write 대상)
let activities: Activity[] = [...seedActivities];
let posts: Post[] = [...seedPosts];

// readonly data (lookup / static)
const COMPANIES: readonly Company[] = seedCompanies;
const EMISSION_FACTORS: readonly EmissionFactor[] = seedEmissionFactors;

// ─── Companies ────────────────────────────────────────────────────────────────

export async function getCompanies(): Promise<Company[]> {
  await delay(300);
  return [...COMPANIES];
}

// ─── EmissionFactors ─────────────────────────────────────────────────────────

export async function getEmissionFactors(): Promise<EmissionFactor[]> {
  await delay(200);
  return [...EMISSION_FACTORS];
}

// ─── Activities ───────────────────────────────────────────────────────────────

export async function getActivities(companyId?: string): Promise<Activity[]> {
  await delay(400);

  const result = companyId
    ? activities.filter((a) => a.companyId === companyId)
    : activities;

  return result.map((a) => ({ ...a }));
}

export async function createActivity(
  input: Omit<Activity, 'id' | 'yearMonth'>
): Promise<Activity> {
  await delay(600);
  maybeThrowError();

  if (!input.activityDate) {
    throw new Error('activityDate는 필수입니다.');
  }
  const yearMonth = input.activityDate.slice(0, 7); // "yyyy-MM-dd" → "yyyy-MM"

  const newActivity: Activity = { ...input, id: nextId('a'), yearMonth };
  activities = [...activities, newActivity];
  return newActivity;
}

export async function createActivities(
  inputs: readonly Omit<Activity, 'id' | 'yearMonth'>[]
): Promise<Activity[]> {
  await delay(700);
  maybeThrowError();

  const newActivities = inputs.map((input) => {
    if (!input.activityDate) {
      throw new Error('activityDate는 필수입니다.');
    }

    return {
      ...input,
      id: nextId('a'),
      yearMonth: input.activityDate.slice(0, 7)
    };
  });

  activities = [...activities, ...newActivities];
  return newActivities;
}

export async function updateActivity(
  id: string,
  input: Partial<Omit<Activity, 'id'>>
): Promise<Activity> {
  await delay(600);
  maybeThrowError();

  const index = activities.findIndex((a) => a.id === id);
  if (index === -1) throw new Error(`Activity(${id})를 찾을 수 없습니다.`);

  const updated: Activity = {
    ...activities[index],
    ...input,
    yearMonth: input.activityDate
      ? input.activityDate.slice(0, 7)
      : activities[index].yearMonth
  };
  activities = activities.map((a) => (a.id === id ? updated : a));
  return updated;
}

export async function deleteActivity(id: string): Promise<void> {
  await delay(500);
  maybeThrowError();

  const exists = activities.some((a) => a.id === id);
  if (!exists) throw new Error(`Activity(${id})를 찾을 수 없습니다.`);
  activities = activities.filter((a) => a.id !== id);
}

// ─── Posts ────────────────────────────────────────────────────────────────────

export async function getPosts(companyId?: string): Promise<Post[]> {
  await delay(400);

  const result = companyId
    ? posts.filter((p) => p.resourceUid === companyId)
    : posts;

  return result.map((p) => ({ ...p }));
}

export async function createPost(input: Omit<Post, 'id'>): Promise<Post> {
  await delay(600);
  maybeThrowError();

  const newPost: Post = { ...input, id: nextId('p') };
  posts = [...posts, newPost];
  return newPost;
}

export async function updatePost(
  id: string,
  input: Partial<Omit<Post, 'id'>>
): Promise<Post> {
  await delay(600);
  maybeThrowError();

  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) throw new Error(`Post(${id})를 찾을 수 없습니다.`);

  const updated: Post = { ...posts[index], ...input };
  posts = posts.map((p) => (p.id === id ? updated : p));
  return updated;
}

export async function deletePost(id: string): Promise<void> {
  await delay(500);
  maybeThrowError();

  const exists = posts.some((p) => p.id === id);
  if (!exists) throw new Error(`Post(${id})를 찾을 수 없습니다.`);
  posts = posts.filter((p) => p.id !== id);
}
