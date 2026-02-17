import { db } from '../firebase';
import { collection, addDoc, getDocs, doc, getDoc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';

// --- Attendance (Firestore) ---
export const getAttendanceData = async () => {
    try {
        const q = query(collection(db, "attendance"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
        console.error("Error fetching attendance:", e);
        return [];
    }
};

export const saveAttendance = async (name) => {
    try {
        const now = new Date();
        const newRecord = {
            name: name,
            date: now.toLocaleDateString(),
            timestamp: now.toLocaleString(),
            status: 'Solved' // Or 'Present'
        };
        await addDoc(collection(db, "attendance"), newRecord);
        return newRecord;
    } catch (e) {
        console.error("Error saving attendance:", e);
    }
};

export const clearData = async () => {
    // Deleting all documents in a collection from client is not recommended for large collections,
    // but for this scale it involves fetching and deleting one by one.
    if (!window.confirm("정말 모든 출석 데이터를 클라우드에서 삭제하시겠습니까?")) return;

    const querySnapshot = await getDocs(collection(db, "attendance"));
    querySnapshot.forEach(async (d) => {
        await deleteDoc(doc(db, "attendance", d.id));
    });
};

// --- Session (Local Only) ---
export const loginStudent = (id) => {
    sessionStorage.setItem('current_student_id', id);
};

export const getCurrentStudent = () => {
    return sessionStorage.getItem('current_student_id');
};

// --- Badges (Firestore: settings/badges) ---
export const getBadges = async () => {
    try {
        const docRef = doc(db, "settings", "badges");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            // Initialize if not exists
            const defaultBadges = { quiz: [], ppt: [], pdf: [] };
            await setDoc(docRef, defaultBadges);
            return defaultBadges;
        }
    } catch (e) {
        console.error("Error fetching badges:", e);
        return { quiz: [], ppt: [], pdf: [] };
    }
};

export const toggleBadge = async (type, weekId) => {
    try {
        const badges = await getBadges();
        const list = badges[type] || [];

        let newList;
        if (list.includes(weekId)) {
            newList = list.filter(id => id !== weekId);
        } else {
            newList = [...list, weekId];
        }

        const newBadges = { ...badges, [type]: newList };
        await setDoc(doc(db, "settings", "badges"), newBadges);
        return newBadges;
    } catch (e) {
        console.error("Error toggling badge:", e);
        return { quiz: [], ppt: [], pdf: [] };
    }
};
