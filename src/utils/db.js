import { db, storage } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';

// --- Helper Functions ---

// Upload a single file and return its URL
const uploadFileToStorage = async (path, file) => {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
};

// --- PPT Images ---
export const savePPTImages = async (week, newFiles, existingUrls = []) => {
    const imageUrls = [];
    const weekStr = week.toString();

    // 1. Upload new files
    for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i];
        const path = `ppt_images/week_${weekStr}/${Date.now()}_${file.name}`;
        const url = await uploadFileToStorage(path, file);
        imageUrls.push(url);
    }

    // 2. Combine with existing
    const finalUrls = [...existingUrls, ...imageUrls];

    // 3. Save URL list to Firestore
    await setDoc(doc(db, "ppt_images", weekStr), {
        images: finalUrls,
        updatedAt: new Date()
    });

    return finalUrls;
};

export const getPPTImages = async (week) => {
    const weekStr = week.toString();
    const docRef = doc(db, "ppt_images", weekStr);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return docSnap.data().images || [];
    } else {
        return []; // Return empty array if no doc
    }
};

// --- Quiz Images ---
export const saveQuizImages = async (week, newFiles, existingUrls = []) => {
    const imageUrls = [];
    const weekStr = week.toString();

    for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i];
        const path = `quiz_images/week_${weekStr}/${Date.now()}_${file.name}`;
        const url = await uploadFileToStorage(path, file);
        imageUrls.push(url);
    }

    const finalUrls = [...existingUrls, ...imageUrls];

    await setDoc(doc(db, "quiz_images", weekStr), {
        images: finalUrls,
        updatedAt: new Date()
    });
    return finalUrls;
};

export const getQuizImages = async (week) => {
    const weekStr = week.toString();
    const docRef = doc(db, "quiz_images", weekStr);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return docSnap.data().images || [];
    }
    return null;
};

// --- PDF ---
export const savePDF = async (week, file) => {
    const weekStr = week.toString();
    const path = `pdfs/week_${weekStr}/${Date.now()}_${file.name}`;
    const url = await uploadFileToStorage(path, file);

    await setDoc(doc(db, "pdfs", weekStr), {
        url: url,
        name: file.name,
        updatedAt: new Date()
    });
    return true;
};

export const getPDF = async (week) => {
    const weekStr = week.toString();
    const docRef = doc(db, "pdfs", weekStr);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        // Return the file as a Blob to match previous behavior for Download logic?
        // Or return URL?
        // AdminPage logic: downloads file to save? No, it just alerts.
        // PPTPage logic: downloads file.
        // Let's return the URL here since it's cleaner, but we might need to fetch it in PPTPage.
        // Actually, for download, a direct link is fine.
        // BUT PPTPage code currently expects a Blob to createObjectUrl.
        // I will change this to return the direct URL string.
        return docSnap.data().url;
    }
    return null;
};
