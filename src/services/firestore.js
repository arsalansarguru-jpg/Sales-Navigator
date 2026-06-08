import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

export const LEADS_COLLECTION = 'leads';

function assertConfigured() {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Add VITE_FIREBASE_* variables to your .env file.'
    );
  }
}

function stripUndefined(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (Array.isArray(value)) {
    return value.map(stripUndefined).filter(v => v !== undefined);
  }
  if (typeof value === 'object') {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      const next = stripUndefined(val);
      if (next !== undefined) cleaned[key] = next;
    }
    return cleaned;
  }
  return value;
}

function leadToDoc(lead) {
  const data = { ...lead };
  delete data.id;
  return stripUndefined(data);
}

export async function getLeads() {
  assertConfigured();
  const snapshot = await getDocs(collection(db, LEADS_COLLECTION));
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));
}

export async function createLead(lead) {
  assertConfigured();
  const { id } = lead;
  if (!id) throw new Error('createLead requires a lead with an id');
  await setDoc(doc(db, LEADS_COLLECTION, String(id)), leadToDoc(lead));
  return lead;
}

export async function updateLead(id, data) {
  assertConfigured();
  await updateDoc(doc(db, LEADS_COLLECTION, String(id)), leadToDoc(data));
}

export async function deleteLead(id) {
  assertConfigured();
  await deleteDoc(doc(db, LEADS_COLLECTION, String(id)));
}

export async function seedLeads(leads) {
  assertConfigured();
  const batch = writeBatch(db);
  leads.forEach(lead => {
    batch.set(doc(db, LEADS_COLLECTION, String(lead.id)), leadToDoc(lead));
  });
  await batch.commit();
}

export async function syncLeads(previousLeads, nextLeads) {
  assertConfigured();

  const prevMap = new Map(previousLeads.map(lead => [String(lead.id), lead]));
  const nextMap = new Map(nextLeads.map(lead => [String(lead.id), lead]));

  const operations = [];

  for (const [id, lead] of nextMap) {
    if (!prevMap.has(id)) {
      operations.push(createLead(lead));
    } else if (JSON.stringify(prevMap.get(id)) !== JSON.stringify(lead)) {
      const data = { ...lead };
      delete data.id;
      operations.push(updateLead(id, data));
    }
  }

  for (const [id] of prevMap) {
    if (!nextMap.has(id)) {
      operations.push(deleteLead(id));
    }
  }

  await Promise.all(operations);
}
