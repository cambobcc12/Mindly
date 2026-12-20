import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { BookOpen } from 'lucide-react';
import { AppUpdateBanner } from './components/AppUpdateBanner';
import { AuthPromptModal } from './components/AuthPromptModal';
import { CategoryView } from './components/CategoryView';
import { CommentDrawer } from './components/CommentDrawer';
import { CourseDetailView } from './components/CourseDetailView';
import { CourseEditorModal } from './components/CourseEditorModal';
import { CoursesView } from './components/CoursesView';
import { Footer } from './components/Footer';
import { FrontPage } from './components/FrontPage';
import { Header } from './components/Header';
import { InboxView } from './components/InboxView';
import { LightboxModal } from './components/LightboxModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OwnerModerationView } from './components/OwnerModerationView';
import { OwnerVaultModal } from './components/OwnerVaultModal';
import { ProfileView } from './components/ProfileView';
import { PublicProfileModal } from './components/PublicProfileModal';
import { PublishModal } from './components/PublishModal';
import { ReaderView } from './components/ReaderView';
import { UtilityRibbon } from './components/UtilityRibbon';
import { VideoFeedView } from './components/VideoFeedView';
import { auth, googleProvider, isQuotaError, testConnection } from './lib/firebase';
import {
  createCourse,
  deleteCourse,
  listAllCourseProgress,
  listAllCoursesForOwner,
  listPublishedCourses,
  listTeacherCourses,
  saveCourseProgress,
  updateAccountRole,
  updateCourse,
} from './lib/coursesService';
import { dictionaries } from './lib/i18n';
import { isOwnerEmail } from './lib/ownerVault';
import {
  checkIsAdmin,
  createPost,
  deletePost,
  isSeeded,
  listAllPostsForOwner,
  listBookmarks,
  listMyPostLikeIds,
  listPublishedPosts,
  listReposts,
  listUserComments,
  listUserPosts,
  moderatePost,
  saveUserLocale,
  seedInitialPosts,
  subscribeAppRelease,
  subscribeUserPosts,
  syncUserProfileAndPrefs,
  toggleBookmark,
  togglePostLike,
  toggleRepost,
  updatePost,
  updateUserProfile,
} from './lib/postsService';
import type {
  ActiveView,
  AccountRole,
  AppReleaseRecord,
  AppUser,
  Course,
  CoursePayload,
  CourseProgress,
  Locale,
  Post,
  PostCategory,
  PostPayload,
  PostType,
  PublicProfileSummary,
  UserCommentRef,
} from './types';

function readStoredLocale(): Locale {
  try {
    const val = window.localStorage.getItem('sastra_locale');
    return val === 'en' ? 'en' : 'km';
  } catch {
    return 'km';
  }
}

const VAULT_SESSION_MS = 30 * 60 * 1000;

export default function App() {
  const [locale, setLocale] = useState<Locale>(readStoredLocale);
  const t = dictionaries[locale];

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [previousView, setPreviousView] = useState<ActiveView>('home');
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'publish' | 'seed' | 'course' | null>(null);

  // Owner Security Vault state lives strictly in memory (never localStorage)
  const [ownerVaultUnlocked, setOwnerVaultUnlocked] = useState(false);
  const [vaultModalMode, setVaultModalMode] = useState<'unlock' | 'rotate' | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, CourseProgress>>({});
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseEditorOpen, setCourseEditorOpen] = useState(false);
  const [allModerationPosts, setAllModerationPosts] = useState<Post[]>([]);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [repostedIds, setRepostedIds] = useState<Set<string>>(new Set());
  const [myComments, setMyComments] = useState<UserCommentRef[]>([]);
  const [seedDone, setSeedDone] = useState<boolean | null>(null);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Owner-broadcast PWA update banner state
  const [appRelease, setAppRelease] = useState<AppReleaseRecord | null>(null);
  const [lastSeenVersion, setLastSeenVersion] = useState<string>(() => {
    try {
      return window.localStorage.getItem('sastra_app_version') || '';
    } catch {
      return '';
    }
  });

  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [commentDrawerPostId, setCommentDrawerPostId] = useState<string | null>(null);
  const [viewingProfileUid, setViewingProfileUid] = useState<string | null>(null);
  const [initialChatTarget, setInitialChatTarget] = useState<PublicProfileSummary | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [lightbox, setLightbox] = useState<{
    images: string[];
    index: number;
    caption: string;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Auto-lock Owner Vault after 30 minutes
  useEffect(() => {
    if (!ownerVaultUnlocked) return;
    const timer = window.setTimeout(() => {
      setOwnerVaultUnlocked(false);
      setActiveView((prev) => (prev === 'moderation' ? 'home' : prev));
    }, VAULT_SESSION_MS);
    return () => window.clearTimeout(timer);
  }, [ownerVaultUnlocked]);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem('sastra_locale', locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  useEffect(() => {
    testConnection();
    const unsubRelease = subscribeAppRelease((release) => {
      setAppRelease(release);
    });
    return () => unsubRelease();
  }, []);

  const loadLibrary = useCallback(async () => {
    setLoadingPosts(true);
    setLoadError(null);
    try {
      const [published, alreadySeeded] = await Promise.all([
        listPublishedPosts(50),
        isSeeded(),
      ]);
      setPosts(published);
      setSeedDone(alreadySeeded);
    } catch (err) {
      setLoadError(isQuotaError(err) ? 'quota' : 'load');
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const loadCourses = useCallback(async () => {
    try {
      const [published, personal, progress] = await Promise.all([
        listPublishedCourses(100),
        user
          ? user.isAdmin
            ? listAllCoursesForOwner(100)
            : listTeacherCourses(user.uid, 100)
          : Promise.resolve([]),
        user ? listAllCourseProgress(user.uid) : Promise.resolve({}),
      ]);
      setCourses(published);
      setMyCourses(personal);
      setCourseProgress(progress);
    } catch {
      // Course browsing should not block the rest of the library.
    }
  }, [user]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const loadUserScopedData = useCallback(async (currentUser: AppUser) => {
    try {
      const tasks: Array<Promise<unknown>> = [
        listUserPosts(currentUser.uid, 50).then(setMyPosts),
        listBookmarks(currentUser.uid).then((marks) =>
          setBookmarkedIds(new Set(marks.map((m) => m.postId))),
        ),
        listReposts(currentUser.uid).then((reps) =>
          setRepostedIds(new Set(reps.map((r) => r.postId))),
        ),
        listUserComments(currentUser.uid).then(setMyComments),
      ];
      if (currentUser.isOwner) {
        tasks.push(listAllPostsForOwner(100).then(setAllModerationPosts));
      }
      await Promise.all(tasks);
    } catch {
      // leave existing state intact
    }
  }, []);

  // Load current user's post likes once posts & auth are ready
  useEffect(() => {
    if (!user?.uid || posts.length === 0) return;
    let active = true;
    listMyPostLikeIds(
      user.uid,
      posts.map((p) => p.id),
    )
      .then((ids) => {
        if (active) setLikedIds(ids);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.uid, posts.length]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const email = fbUser.email || '';
        const isOwner = isOwnerEmail(email, fbUser.emailVerified);
        const isAdmin = await checkIsAdmin(fbUser.uid, email, fbUser.emailVerified);
        const appUser: AppUser = {
          uid: fbUser.uid,
          displayName: fbUser.displayName || email.split('@')[0] || 'Contributor',
          username: '',
          email,
          photoUrl: fbUser.photoURL || '',
          coverBgUrl: '',
          bio: '',
          socialLinks: [],
          emailVerified: fbUser.emailVerified,
          isOwner,
          isAdmin,
          verificationTier: isOwner ? 'owner' : '',
          followerCount: 0,
          followingCount: 0,
        };
        setUser(appUser);
        setAuthReady(true);
        if (!isOwner) {
          setOwnerVaultUnlocked(false);
          setAllModerationPosts([]);
        }
        try {
          const synced = await syncUserProfileAndPrefs(appUser, readStoredLocale());
          if (synced.locale) setLocale(synced.locale);
          if (synced.profile) {
            setUser((prev) =>
              prev && prev.uid === appUser.uid
                ? {
                    ...prev,
                    displayName: synced.profile!.displayName,
                    username: synced.profile!.username || '',
                    photoUrl: synced.profile!.photoUrl,
                    coverBgUrl: synced.profile!.coverBgUrl,
                    bio: synced.profile!.bio,
                    socialLinks: synced.profile!.socialLinks || [],
                                        accountRole: synced.profile!.accountRole || 'student',
                    verificationTier: isOwner
                      ? 'owner'
                      : synced.profile!.verificationTier || '',
                    followerCount: synced.profile!.followerCount || 0,
                    followingCount: synced.profile!.followingCount || 0,
                  }
                : prev,
            );
          }
        } catch {
          // non-blocking
        }
        await loadUserScopedData(appUser);
      } else {
        setUser(null);
        setOwnerVaultUnlocked(false);
        setAllModerationPosts([]);
        setMyPosts([]);
        setLikedIds(new Set());
        setBookmarkedIds(new Set());
        setRepostedIds(new Set());
        setMyComments([]);
        setInitialChatTarget(null);
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [loadUserScopedData]);

  // Real-time subscription for user's own posts so Pending -> Approved / Rejected + Reason appear instantly
  useEffect(() => {
    if (!user?.uid) return;
    const unsubscribe = subscribeUserPosts(user.uid, (livePosts) => {
      setMyPosts(livePosts);
    });
    return () => unsubscribe();
  }, [user?.uid]);

  const pendingCount = useMemo(
    () => allModerationPosts.filter((p) => p.status === 'pending').length,
    [allModerationPosts],
  );

  const handleSeed = useCallback(
    async (activeUser: AppUser) => {
      setSeeding(true);
      try {
        const created = await seedInitialPosts(activeUser);
        setSeedDone(true);
        if (created) {
          notify(
            activeUser.isAdmin
              ? dictionaries[locale].seedSuccess
              : dictionaries[locale].toastSubmittedPending,
          );
        }
        await Promise.all([loadLibrary(), loadUserScopedData(activeUser)]);
      } catch (err) {
        notify(
          isQuotaError(err)
            ? dictionaries[locale].errQuotaExceeded
            : dictionaries[locale].errSaveFailed,
          true,
        );
      } finally {
        setSeeding(false);
      }
    },
    [loadLibrary, loadUserScopedData, locale, notify],
  );

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setShowAuthModal(false);
      if (cred.user && pendingAction === 'publish') {
        setPendingAction(null);
        setEditingPost(null);
        setPublishOpen(true);
      } else if (cred.user && pendingAction === 'seed') {
        setPendingAction(null);
        const email = cred.user.email || '';
        const ownerFlag = isOwnerEmail(email, cred.user.emailVerified);
        const appUser: AppUser = {
          uid: cred.user.uid,
          displayName: cred.user.displayName || email.split('@')[0] || 'Contributor',
          username: '',
          email,
          photoUrl: cred.user.photoURL || '',
          coverBgUrl: '',
          bio: '',
          emailVerified: cred.user.emailVerified,
          isOwner: ownerFlag,
          isAdmin: ownerFlag,
        };
        await handleSeed(appUser);
      } else if (cred.user && pendingAction === 'course') {
        setPendingAction(null);
        setEditingCourse(null);
        setCourseEditorOpen(true);
        setActiveView('course');
      }
    } catch {
      notify(t.errSignInPopup, true);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOwnerVaultUnlocked(false);
    if (activeView === 'my-space' || activeView === 'moderation' || activeView === 'inbox') {
      setActiveView('home');
    }
  };

  const handleLocaleChange = async (next: Locale) => {
    setLocale(next);
    if (user) {
      try {
        await saveUserLocale(user, next);
      } catch {
        // non-blocking
      }
    }
  };

  const handleNavigate = (view: ActiveView) => {
    if (view === 'moderation' && (!user?.isOwner || !ownerVaultUnlocked)) {
      return;
    }
    setActiveView(view);
      if (view === 'course') setSelectedCourse(null);
    setActivePostId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOwnerVaultClick = () => {
    if (!user?.isOwner) return;
    if (ownerVaultUnlocked) {
      setActiveView('moderation');
      setActivePostId(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      setVaultModalMode('unlock');
    }
  };

  const handleOpenPost = (post: Post) => {
    if (activeView !== 'reader') {
      setPreviousView(activeView);
    }
    setActivePostId(post.id);
    setActiveView('reader');
  };

  const handlePublishClick = () => {
    if (!user) {
      setPendingAction('publish');
      setShowAuthModal(true);
      return;
    }
    if (!user.emailVerified) {
      notify(t.errAuthRequired, true);
      return;
    }
    setEditingPost(null);
    setPublishOpen(true);
  };

  const handleSeedClick = () => {
    if (!user) {
      setPendingAction('seed');
      setShowAuthModal(true);
      return;
    }
    handleSeed(user);
  };

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setPublishOpen(true);
  };

  const handleSavePost = async (payload: PostPayload, existingPostId?: string) => {
    if (!user || !user.emailVerified) {
      throw new Error(t.errAuthRequired);
    }
    try {
      if (existingPostId) {
        const finalStatus = await updatePost(existingPostId, user, payload);
        notify(finalStatus === 'pending' ? t.toastSubmittedPending : t.toastUpdated);
      } else {
        const created = await createPost(user, payload);
        notify(created.status === 'pending' ? t.toastSubmittedPending : t.toastPublished);
        setActivePostId(created.id);
        setPreviousView(created.status === 'published' ? 'home' : 'my-space');
        setActiveView(created.status === 'published' ? 'reader' : 'my-space');
      }
      setPublishOpen(false);
      setEditingPost(null);
      await Promise.all([loadLibrary(), loadUserScopedData(user)]);
    } catch (err) {
      if (isQuotaError(err)) {
        throw new Error(t.errQuotaExceeded);
      }
      throw new Error(t.errSaveFailed);
    }
  };

  const handleApprovePost = async (postId: string) => {
    if (!user?.isOwner || !ownerVaultUnlocked) return;
    try {
      await moderatePost(postId, 'published', '');
      notify(t.toastApproved);
      await Promise.all([loadLibrary(), loadUserScopedData(user)]);
    } catch (err) {
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleRejectPost = async (postId: string, note: string) => {
    if (!user?.isOwner || !ownerVaultUnlocked) return;
    try {
      await moderatePost(postId, 'rejected', note);
      notify(t.toastRejected);
      await Promise.all([loadLibrary(), loadUserScopedData(user)]);
    } catch (err) {
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setMyPosts((prev) => prev.filter((p) => p.id !== postId));
      setAllModerationPosts((prev) => prev.filter((p) => p.id !== postId));
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
      notify(t.toastDeleted);
      if (activeView === 'reader') {
        setActiveView(previousView === 'reader' ? 'home' : previousView);
        setActivePostId(null);
      }
    } catch (err) {
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const currentlyLiked = likedIds.has(postId);
    const shouldLike = !currentlyLiked;
    const delta = shouldLike ? 1 : -1;

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (shouldLike) next.add(postId);
      else next.delete(postId);
      return next;
    });
    const bump = (list: Post[]) =>
      list.map((p) =>
        p.id === postId ? { ...p, likeCount: Math.max(0, (p.likeCount || 0) + delta) } : p,
      );
    setPosts(bump);
    setMyPosts(bump);
    setAllModerationPosts(bump);

    try {
      await togglePostLike(postId, user.uid, shouldLike);
    } catch (err) {
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(postId);
        else next.delete(postId);
        return next;
      });
      const rollback = (list: Post[]) =>
        list.map((p) =>
          p.id === postId ? { ...p, likeCount: Math.max(0, (p.likeCount || 0) - delta) } : p,
        );
      setPosts(rollback);
      setMyPosts(rollback);
      setAllModerationPosts(rollback);
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleApplyUpdate = async (version: string) => {
    try {
      window.localStorage.setItem('sastra_app_version', version);
    } catch {
      // ignore storage errors
    }
    setLastSeenVersion(version);
    try {
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
    } catch {
      // proceed to reload cleanly
    }
    window.location.reload();
  };

  const handleDismissUpdate = (version: string) => {
    try {
      window.localStorage.setItem('sastra_app_version', version);
    } catch {
      // ignore
    }
    setLastSeenVersion(version);
  };

  const handleToggleBookmark = async (postId: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const currentlySaved = bookmarkedIds.has(postId);
    const shouldSave = !currentlySaved;

    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (shouldSave) next.add(postId);
      else next.delete(postId);
      return next;
    });

    try {
      await toggleBookmark(user.uid, postId, shouldSave);
      notify(shouldSave ? t.toastBookmarkAdded : t.toastBookmarkRemoved);
    } catch (err) {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (currentlySaved) next.add(postId);
        else next.delete(postId);
        return next;
      });
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleToggleRepost = async (postId: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const currentlyReposted = repostedIds.has(postId);
    const shouldRepost = !currentlyReposted;

    setRepostedIds((prev) => {
      const next = new Set(prev);
      if (shouldRepost) next.add(postId);
      else next.delete(postId);
      return next;
    });

    try {
      await toggleRepost(user.uid, postId, shouldRepost);
      notify(shouldRepost ? t.toastRepostAdded : t.toastRepostRemoved);
    } catch (err) {
      setRepostedIds((prev) => {
        const next = new Set(prev);
        if (currentlyReposted) next.add(postId);
        else next.delete(postId);
        return next;
      });
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleUpdateProfile = async (patch: {
    displayName: string;
    username: string;
    bio: string;
    photoUrl: string;
    coverBgUrl: string;
    accountRole?: AccountRole;
    socialLinks?: string[];
  }) => {
    if (!user) return;
    const saved = await updateUserProfile(user, patch);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            displayName: saved.displayName,
            username: saved.username || prev.username,
            bio: saved.bio,
            photoUrl: saved.photoUrl,
            coverBgUrl: saved.coverBgUrl,
            accountRole: saved.accountRole,
            socialLinks: saved.socialLinks || [],
          }
        : prev,
    );
    notify(t.profileSavedToast);
  };

  const handleOpenCourse = (course: Course) => {
    setSelectedCourse(course);
    setActiveView('course');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCreateCourse = () => {
    if (!user) {
      setPendingAction('course');
      setShowAuthModal(true);
      return;
    }
    if (!user.emailVerified) {
      notify(t.errAuthRequired, true);
      return;
    }
    setEditingCourse(null);
    setCourseEditorOpen(true);
  };

  const handleSaveCourse = async (payload: CoursePayload, existingId?: string) => {
    if (!user || !user.emailVerified) throw new Error(t.errAuthRequired);
    const status = existingId
      ? await updateCourse(existingId, user, payload)
      : (await createCourse(user, payload)).status;
    setEditingCourse(null);
    setCourseEditorOpen(false);
    notify(status === 'pending' ? t.toastSubmittedPending : t.toastPublished);
    await loadCourses();
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourse(courseId);
      setCourses((items) => items.filter((course) => course.id !== courseId));
      setMyCourses((items) => items.filter((course) => course.id !== courseId));
      if (selectedCourse?.id === courseId) setSelectedCourse(null);
      notify(t.toastDeleted);
    } catch (err) {
      notify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
      throw err;
    }
  };

  const handleSwitchRole = async (role: AccountRole) => {
    if (!user) return;
    await updateAccountRole(user.uid, role);
    setUser((current) => (current ? { ...current, accountRole: role } : current));
  };

  const handleMarkEpisodeWatched = async (
    courseId: string,
    episodeId: string,
    markComplete: boolean,
  ) => {
    if (!user) return;
    const current = courseProgress[courseId];
    const completed = new Set(current?.completedEpisodeIds || []);
    if (markComplete) completed.add(episodeId);
    await saveCourseProgress(user.uid, courseId, episodeId, Array.from(completed));
    setCourseProgress((items) => ({
      ...items,
      [courseId]: {
        courseId,
        completedEpisodeIds: Array.from(completed),
        lastEpisodeId: episodeId,
        lastWatchedAt: null,
      },
    }));
  };

  const handleStartChatWithProfile = (target: PublicProfileSummary) => {
    setViewingProfileUid(null);
    if (!user) {
      setPendingAction(null);
      setShowAuthModal(true);
      return;
    }
    setInitialChatTarget(target);
    setActiveView('inbox');
    setActivePostId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenPostById = (postId: string) => {
    const found =
      posts.find((p) => p.id === postId) ||
      myPosts.find((p) => p.id === postId) ||
      allModerationPosts.find((p) => p.id === postId);
    if (found) handleOpenPost(found);
  };

  const handleCommentCountChange = (postId: string, delta: number) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount + delta) } : p,
      ),
    );
    setMyPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount + delta) } : p,
      ),
    );
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeView !== 'video' && post.type === 'video') return false;
      if (selectedCategory !== 'all' && post.category !== selectedCategory) return false;
      if (q) {
        const haystack = [
          post.titleKm,
          post.titleEn,
          post.summaryKm,
          post.summaryEn,
          post.authorName,
          post.attachmentName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeView, posts, searchQuery, selectedCategory]);

  const categoryFilteredPosts = useMemo(() => {
    if (
      activeView === 'lesson' ||
      activeView === 'document' ||
      activeView === 'article' ||
      activeView === 'photo' ||
      activeView === 'video'
    ) {
      return filteredPosts.filter((p) => p.type === activeView);
    }
    return filteredPosts;
  }, [activeView, filteredPosts]);

  const activePost = useMemo(() => {
    if (!activePostId) return null;
    return (
      posts.find((p) => p.id === activePostId) ||
      myPosts.find((p) => p.id === activePostId) ||
      allModerationPosts.find((p) => p.id === activePostId) ||
      null
    );
  }, [activePostId, allModerationPosts, myPosts, posts]);

  const savedPosts = useMemo(() => {
    const byId = new Map<string, Post>();
    for (const p of posts) byId.set(p.id, p);
    for (const p of myPosts) byId.set(p.id, p);
    return Array.from(bookmarkedIds)
      .map((id) => byId.get(id))
      .filter((p): p is Post => Boolean(p));
  }, [bookmarkedIds, myPosts, posts]);

  const repostedPosts = useMemo(() => {
    const byId = new Map<string, Post>();
    for (const p of posts) byId.set(p.id, p);
    for (const p of myPosts) byId.set(p.id, p);
    return Array.from(repostedIds)
      .map((id) => byId.get(id))
      .filter((p): p is Post => Boolean(p));
  }, [myPosts, posts, repostedIds]);

  const commentDrawerPost = useMemo(() => {
    if (!commentDrawerPostId) return null;
    return (
      posts.find((p) => p.id === commentDrawerPostId) ||
      myPosts.find((p) => p.id === commentDrawerPostId) ||
      allModerationPosts.find((p) => p.id === commentDrawerPostId) ||
      null
    );
  }, [allModerationPosts, commentDrawerPostId, myPosts, posts]);

  const inboxBadge = useMemo(() => {
    if (!user) return 0;
    if (user.isOwner) return pendingCount;
    return myPosts.filter((p) => p.status === 'pending' || p.status === 'rejected').length;
  }, [myPosts, pendingCount, user]);

  const showFilterRibbon =
    activeView === 'home' ||
    activeView === 'lesson' ||
    activeView === 'document' ||
    activeView === 'article' ||
    activeView === 'photo';

  const defaultPublishType: PostType =
    activeView === 'lesson' ||
    activeView === 'document' ||
    activeView === 'article' ||
    activeView === 'photo' ||
    activeView === 'video'
      ? activeView
      : 'lesson';

  const hasActiveFilter = selectedCategory !== 'all' || searchQuery.trim().length > 0;

  const hideShellAll = activeView === 'video';
  const hideShellMobile = activeView === 'my-space';

  return (
    <div
      className={`min-h-screen flex flex-col text-[var(--color-ink)] ${
        locale === 'km' ? 'locale-km' : 'locale-en'
      }`}
    >
      {!hideShellAll && (
        <div className={hideShellMobile ? 'hidden md:block' : ''}>
          <Header
            activeView={activeView}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            onNavigate={handleNavigate}
            onPublishClick={handlePublishClick}
            t={t}
          />
        </div>
      )}

      {!hideShellAll && (
        <div className={hideShellMobile ? 'hidden md:block' : ''}>
          <UtilityRibbon
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            user={user}
            onSignInClick={() => {
              setPendingAction(null);
              setShowAuthModal(true);
            }}
            onMySpaceClick={() => handleNavigate('my-space')}
            isMySpaceActive={activeView === 'my-space'}
            onInboxClick={() => handleNavigate('inbox')}
            isInboxActive={activeView === 'inbox'}
            inboxBadge={inboxBadge}
            onOwnerVaultClick={handleOwnerVaultClick}
            ownerVaultUnlocked={ownerVaultUnlocked}
            pendingCount={pendingCount}
            showFilters={showFilterRibbon}
            t={t}
          />
        </div>
      )}

      <main className={`flex-1 ${activeView === 'video' ? 'pb-0' : ''}`}>
        {loadingPosts ? (
          <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-24 text-center text-sm text-[var(--color-ink-muted)]">
            {t.loading}
          </div>
        ) : loadError ? (
          <div className="max-w-lg mx-auto px-6 py-24 text-center">
            <div className="rounded-3xl surface-card p-8">
              <p className="text-sm text-[var(--color-ink-secondary)] mb-5">
                {loadError === 'quota' ? t.errQuotaExceeded : t.loadingError}
              </p>
              <button
                type="button"
                onClick={loadLibrary}
                className="btn-hd-primary px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t.retry}
              </button>
            </div>
          </div>
        ) : activeView === 'video' ? (
          <VideoFeedView
            posts={posts.filter((p) => p.type === 'video' && p.videoUrl.trim().length > 0)}
            locale={locale}
            t={t}
            likedIds={likedIds}
            bookmarkedIds={bookmarkedIds}
            repostedIds={repostedIds}
            onOpenComments={(p) => setCommentDrawerPostId(p.id)}
            onToggleLike={handleToggleLike}
            onToggleBookmark={handleToggleBookmark}
            onToggleRepost={handleToggleRepost}
            onOpenPost={handleOpenPost}
            onViewProfile={(uid) => setViewingProfileUid(uid)}
            onBack={() => handleNavigate('home')}
          />
        ) : activeView === 'course' ? (
          selectedCourse ? (
            <CourseDetailView
              course={selectedCourse}
              progress={courseProgress[selectedCourse.id] || null}
              user={user}
              locale={locale}
              t={t}
              onBack={() => setSelectedCourse(null)}
              onEditCourse={(course) => {
                setEditingCourse(course);
                setCourseEditorOpen(true);
              }}
              onMarkEpisodeWatched={handleMarkEpisodeWatched}
              onViewProfile={(uid) => setViewingProfileUid(uid)}
            />
          ) : (
            <CoursesView
              courses={courses}
              myCourses={myCourses}
              progressMap={courseProgress}
              user={user}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              locale={locale}
              t={t}
              onOpenCourse={handleOpenCourse}
              onCreateCourse={handleCreateCourse}
              onEditCourse={(course) => {
                setEditingCourse(course);
                setCourseEditorOpen(true);
              }}
              onDeleteCourse={handleDeleteCourse}
              onSwitchRole={handleSwitchRole}
              onRequireAuth={() => {
                setPendingAction(null);
                setShowAuthModal(true);
              }}
              onViewProfile={(uid) => setViewingProfileUid(uid)}
            />
          )
        ) : activeView === 'moderation' && user?.isOwner && ownerVaultUnlocked ? (
          <OwnerModerationView
            owner={user}
            allPosts={allModerationPosts}
            locale={locale}
            t={t}
            onApprove={handleApprovePost}
            onReject={handleRejectPost}
            onDelete={handleDeletePost}
            onOpenPost={handleOpenPost}
            onRotatePasscode={() => setVaultModalMode('rotate')}
            onLockVault={() => {
              setOwnerVaultUnlocked(false);
              setActiveView('home');
            }}
            onNotify={notify}
          />
        ) : activeView === 'inbox' ? (
          user && authReady ? (
            <InboxView
              user={user}
              myPosts={myPosts}
              pendingCount={pendingCount}
              locale={locale}
              t={t}
              initialChatTarget={initialChatTarget}
              onClearInitialChatTarget={() => setInitialChatTarget(null)}
              onOpenPost={handleOpenPost}
              onViewProfile={(uid) => setViewingProfileUid(uid)}
              onOpenImage={(url, caption) => setLightbox({ images: [url], index: 0, caption })}
              onOwnerVaultClick={handleOwnerVaultClick}
              onUsernameClaimed={(username) =>
                setUser((prev) => (prev ? { ...prev, username } : prev))
              }
              onNotify={notify}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
              <div className="rounded-3xl surface-card p-8">
                <h1 className="editorial-display text-2xl font-bold mb-3">
                  {t.signInPromptTitle}
                </h1>
                <p className="text-sm text-[var(--color-ink-secondary)] mb-6">
                  {t.signInPromptDesc}
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="btn-hd-primary px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {t.continueWithGoogle}
                </button>
              </div>
            </div>
          )
        ) : activeView === 'my-space' ? (
          user && authReady ? (
            <ProfileView
              user={user}
              myPosts={myPosts}
              myCourses={myCourses}
              savedPosts={savedPosts}
              repostedPosts={repostedPosts}
              myComments={myComments}
              locale={locale}
              onLocaleChange={handleLocaleChange}
              t={t}
              onBackHome={() => handleNavigate('home')}
              onOpenPost={handleOpenPost}
              onOpenPostById={handleOpenPostById}
              onOpenCourse={handleOpenCourse}
              onCreateCourse={handleCreateCourse}
              onEditPost={handleEditPost}
              onDeletePost={handleDeletePost}
              onPublishClick={handlePublishClick}
              onOwnerVaultClick={handleOwnerVaultClick}
              ownerVaultUnlocked={ownerVaultUnlocked}
              pendingCount={pendingCount}
              onUpdateProfile={handleUpdateProfile}
              onSignOut={handleSignOut}
              onNotify={notify}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
              <div className="rounded-3xl surface-card p-8">
                <h1 className="editorial-display text-2xl font-bold mb-3">
                  {t.signInPromptTitle}
                </h1>
                <p className="text-sm text-[var(--color-ink-secondary)] mb-6">
                  {t.signInPromptDesc}
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="btn-hd-primary px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {t.continueWithGoogle}
                </button>
              </div>
            </div>
          )
        ) : activeView === 'reader' && activePost ? (
          <ReaderView
            post={activePost}
            locale={locale}
            t={t}
            user={user}
            isBookmarked={bookmarkedIds.has(activePost.id)}
            isReposted={repostedIds.has(activePost.id)}
            isLiked={likedIds.has(activePost.id)}
            onBack={() => {
              setActiveView(previousView === 'reader' ? 'home' : previousView);
              setActivePostId(null);
            }}
            onToggleLike={handleToggleLike}
            onToggleBookmark={handleToggleBookmark}
            onToggleRepost={handleToggleRepost}
            onOpenComments={(p) => setCommentDrawerPostId(p.id)}
            onEdit={handleEditPost}
            onDelete={handleDeletePost}
            onOpenLightbox={(images, index, caption) =>
              setLightbox({ images, index, caption })
            }
            onViewProfile={(uid) => setViewingProfileUid(uid)}
          />
        ) : posts.length === 0 ? (
          <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fade-in">
            <div className="rounded-[32px] surface-card p-8 sm:p-10">
              <div className="w-14 h-14 mx-auto mb-6 rounded-2xl btn-hd-primary flex items-center justify-center">
                <BookOpen className="w-7 h-7 stroke-[1.8]" aria-hidden="true" />
              </div>
              <h1 className="editorial-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
                {t.emptyTitle}
              </h1>
              <p className="mt-4 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                {t.emptyDesc}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                {seedDone !== true && (
                  <button
                    type="button"
                    onClick={handleSeedClick}
                    disabled={seeding}
                    className="btn-hd-primary px-6 py-3 rounded-full text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {seeding ? t.seeding : t.seedSampleBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePublishClick}
                  className="btn-hd-soft px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {t.publishBtn}
                </button>
              </div>
            </div>
          </div>
        ) : categoryFilteredPosts.length === 0 ? (
          <div className="max-w-md mx-auto px-4 py-20 text-center">
            <div className="rounded-3xl surface-card p-8">
              <p className="text-sm text-[var(--color-ink-secondary)] mb-5">
                {t.noFilterResults}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="btn-hd-soft px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>
          </div>
        ) : activeView === 'home' ? (
          <FrontPage
            posts={filteredPosts}
            locale={locale}
            t={t}
            bookmarkedIds={bookmarkedIds}
            onOpenPost={handleOpenPost}
            onToggleBookmark={handleToggleBookmark}
            onNavigate={handleNavigate}
          />
        ) : (
          <CategoryView
            type={activeView as PostType}
            posts={categoryFilteredPosts}
            locale={locale}
            t={t}
            bookmarkedIds={bookmarkedIds}
            onOpenPost={handleOpenPost}
            onToggleBookmark={handleToggleBookmark}
            onOpenLightbox={(images, index, caption) =>
              setLightbox({ images, index, caption })
            }
          />
        )}
      </main>

      {!hideShellAll && (
        <div className={hideShellMobile ? 'hidden md:block' : ''}>
          <Footer onNavigate={handleNavigate} onPublishClick={handlePublishClick} t={t} locale={locale} />
        </div>
      )}

      {/* TikTok-style Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeView={activeView}
        isSignedIn={Boolean(user)}
        badgeCount={inboxBadge}
        onNavigate={handleNavigate}
        onPublishClick={handlePublishClick}
        t={t}
      />

      {/* On-Demand Frosted Glass Comment Drawer */}
      {commentDrawerPost && (
        <CommentDrawer
          post={commentDrawerPost}
          locale={locale}
          t={t}
          user={user}
          onClose={() => setCommentDrawerPostId(null)}
          onRequireAuth={() => {
            setPendingAction(null);
            setShowAuthModal(true);
          }}
          onViewProfile={(uid) => {
            setCommentDrawerPostId(null);
            setViewingProfileUid(uid);
          }}
          onOpenImage={(url, caption) => setLightbox({ images: [url], index: 0, caption })}
          onCommentCountChange={handleCommentCountChange}
          onCommentAdded={() => {
            if (user) {
              listUserComments(user.uid)
                .then(setMyComments)
                .catch(() => {});
            }
          }}
          onNotify={notify}
        />
      )}

      {viewingProfileUid && (
        <PublicProfileModal
          targetUid={viewingProfileUid}
          currentUser={user}
          locale={locale}
          t={t}
          onClose={() => setViewingProfileUid(null)}
          onRequireAuth={() => {
            setViewingProfileUid(null);
            setPendingAction(null);
            setShowAuthModal(true);
          }}
          onOpenPost={(p) => {
            setViewingProfileUid(null);
            handleOpenPost(p);
          }}
          onStartChat={handleStartChatWithProfile}
          onNotify={notify}
        />
      )}

      {publishOpen && user && (
        <PublishModal
          user={user}
          initialPost={editingPost}
          defaultType={defaultPublishType}
          isOwnerOrAdmin={Boolean(user.isAdmin)}
          locale={locale}
          t={t}
          onClose={() => {
            setPublishOpen(false);
            setEditingPost(null);
          }}
          onSubmit={handleSavePost}
        />
      )}

      {courseEditorOpen && user && (
        <CourseEditorModal
          user={user}
          initialCourse={editingCourse}
          locale={locale}
          t={t}
          onClose={() => {
            setCourseEditorOpen(false);
            setEditingCourse(null);
          }}
          onSave={handleSaveCourse}
        />
      )}

      {showAuthModal && (
        <AuthPromptModal
          t={t}
          onClose={() => {
            setShowAuthModal(false);
            setPendingAction(null);
          }}
          onContinueWithGoogle={handleSignIn}
          signingIn={signingIn}
        />
      )}

      {vaultModalMode && user?.isOwner && (
        <OwnerVaultModal
          mode={vaultModalMode}
          actorUid={user.uid}
          ownerEmail={user.email}
          locale={locale}
          t={t}
          onClose={() => setVaultModalMode(null)}
          onUnlocked={() => {
            setVaultModalMode(null);
            setOwnerVaultUnlocked(true);
            setActiveView('moderation');
            setActivePostId(null);
            loadUserScopedData(user);
          }}
          onNotify={notify}
        />
      )}

      {lightbox && (
        <LightboxModal
          images={lightbox.images}
          index={lightbox.index}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
          onIndexChange={(nextIndex) =>
            setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
          }
        />
      )}

      <AppUpdateBanner
        release={appRelease}
        lastSeenVersion={lastSeenVersion}
        locale={locale}
        t={t}
        onApplyUpdate={handleApplyUpdate}
        onDismiss={handleDismissUpdate}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] text-center px-5 py-3 rounded-full text-xs sm:text-sm font-semibold shadow-xl transition-opacity animate-fade-in ${
            toast.isError
              ? 'bg-rose-600 text-white'
              : 'glass-composer text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
