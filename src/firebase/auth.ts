
'use client';
import {
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
  User,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import {
  Firestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';

const provider = new GoogleAuthProvider();

export async function signInWithGoogle(auth: Auth, firestore: Firestore) {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const additionalInfo = getAdditionalUserInfo(result);

    if (additionalInfo?.isNewUser) {
      // Create a new document in the users collection
      const userRef = doc(firestore, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) {
        await setDoc(userRef, {
            id: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            role: 'user', // default role
            createdAt: serverTimestamp(),
        });
      }
    }
    return { user, error: null };
  } catch (error: any) {
    console.error('Error during Google sign-in:', error);
    return { user: null, error };
  }
}


export async function signUpWithEmail(auth: Auth, firestore: Firestore, email: string, password: string, displayName: string) {
    try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;

        // Create a new document in the users collection
        const userRef = doc(firestore, 'users', user.uid);
        await setDoc(userRef, {
            id: user.uid,
            email: user.email,
            displayName: displayName,
            photoURL: '',
            role: 'user', // default role
            createdAt: serverTimestamp(),
        });
        
        return { user, error: null };
    } catch (error: any) {
        console.error('Error during email sign-up:', error);
        return { user: null, error };
    }
}
