import { db } from "./firebase";
import { collection, addDoc, getDocs, query, where, deleteDoc, doc, getDoc, updateDoc } from "firebase/firestore";

export const createTrip = async (userId, tripData) => {
    try {
        const tripRef = await addDoc(collection(db, "trips"), {
            ...tripData,
            userId,
            createdAt: new Date().toISOString()
        });
        return tripRef.id;
    } catch (error) {
        console.error("Error creating trip: ", error);
        throw error;
    }
};

export const getUserTrips = async (userId) => {
    try {
        const q = query(
            collection(db, "trips"), 
            where("userId", "==", userId)
        );
        const querySnapshot = await getDocs(q);
        const trips = [];
        querySnapshot.forEach((doc) => {
            trips.push({ id: doc.id, ...doc.data() });
        });
        // Sort by created date descending locally, since we didn't create a composite index yet
        return trips.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        console.error("Error fetching trips: ", error);
        throw error;
    }
};

export const deleteTrip = async (tripId) => {
    try {
        await deleteDoc(doc(db, "trips", tripId));
        return true;
    } catch (error) {
        console.error("Error deleting trip: ", error);
        throw error;
    }
};

export const getTripById = async (tripId) => {
    try {
        const tripSnap = await getDoc(doc(db, "trips", tripId));
        if (tripSnap.exists()) {
            return { id: tripSnap.id, ...tripSnap.data() };
        } else {
            throw new Error("Trip not found");
        }
    } catch (error) {
        console.error("Error fetching trip: ", error);
        throw error;
    }
};

export const updateTripStops = async (tripId, stops) => {
    try {
        const tripRef = doc(db, "trips", tripId);
        await updateDoc(tripRef, { stops });
        return true;
    } catch (error) {
        console.error("Error updating trip stops: ", error);
        throw error;
    }
};

export const updateTripBudget = async (tripId, budgetData) => {
    try {
        const tripRef = doc(db, "trips", tripId);
        await updateDoc(tripRef, { budget: budgetData });
        return true;
    } catch (error) {
        console.error("Error updating trip budget: ", error);
        throw error;
    }
};

export const updateTripPackingList = async (tripId, packingList) => {
    try {
        const tripRef = doc(db, "trips", tripId);
        await updateDoc(tripRef, { packingList });
        return true;
    } catch (error) {
        console.error("Error updating trip packing list: ", error);
        throw error;
    }
};
