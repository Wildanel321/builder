'use server';

/* eslint-disable @typescript-eslint/no-explicit-any */

import { db } from '@/lib/db';
import { projects, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { getServerSession } from 'next-auth';

export async function saveProjectAction(
  projectId: string,
  name: string,
  pages: any,
  settings: any
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return { success: false, error: 'Unauthorized' };
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, session.user.email),
    });

    if (!user) {
      return { success: false, error: 'User profile not found in database' };
    }

    // Check if project already exists
    const existing = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
    });

    if (existing) {
      if (existing.userId !== user.id) {
        return { success: false, error: 'Unauthorized to modify this project' };
      }
      await db
        .update(projects)
        .set({
          name,
          pages,
          settings,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, projectId));
    } else {
      await db.insert(projects).values({
        id: projectId,
        name,
        userId: user.id,
        pages,
        settings,
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error('Server action saveProjectAction error:', error);
    return { success: false, error: error.message || 'Database saving failure' };
  }
}

export async function loadProjectAction(projectId: string) {
  try {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
    });
    if (!project) return { success: false, error: 'Project not found' };
    return { success: true, project };
  } catch (error: any) {
    console.error('Server action loadProjectAction error:', error);
    return { success: false, error: error.message || 'Database loading failure' };
  }
}

export async function listUserProjectsAction() {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) return { success: false, error: 'Unauthorized' };

    const user = await db.query.users.findFirst({
      where: eq(users.email, session.user.email),
    });
    if (!user) return { success: false, error: 'User profile not found' };

    const list = await db.query.projects.findMany({
      where: eq(projects.userId, user.id),
      orderBy: (p, { desc }) => [desc(p.updatedAt)],
    });

    return { success: true, projects: list };
  } catch (error: any) {
    console.error('Server action listUserProjectsAction error:', error);
    return { success: false, error: error.message || 'Database query failure' };
  }
}

export async function deleteProjectAction(projectId: string) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) return { success: false, error: 'Unauthorized' };

    const user = await db.query.users.findFirst({
      where: eq(users.email, session.user.email),
    });
    if (!user) return { success: false, error: 'User profile not found' };

    await db
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
      
    return { success: true };
  } catch (error: any) {
    console.error('Server action deleteProjectAction error:', error);
    return { success: false, error: error.message || 'Database deletion failure' };
  }
}
