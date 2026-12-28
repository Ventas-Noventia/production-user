export {initializeApp} from 'firebase/app'
export {getAuth, updatePassword,EmailAuthProvider,reauthenticateWithCredential,sendPasswordResetEmail, signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'firebase/auth'
export {getFirestore,onSnapshot,doc,collection,getDocFromServer,getDocsFromServer,runTransaction,setDoc,serverTimestamp} from 'firebase/firestore'
