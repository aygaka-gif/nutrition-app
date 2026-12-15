// =====================================================================
// Nutrition Eye Pro - Frontend Supabase Integration (Safe Public Anon Key Only)
// Include <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// before loading this file in index.html.
// NEVER put service_role or Gemini secret keys in this file!
// =====================================================================

const SUPABASE_URL = "https://mqbrpjdtwmnmquwfnwyb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_hib4txBmq_XwKbbWZYbx6w_5GE7TfD3";

const sb = (window.supabase && SUPABASE_URL.startsWith("https://"))
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

async function signUpClinic(email, password, clinicInfo) {
    if (!sb) throw new Error("Supabase client not initialized");
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw error;
    if (data.user) {
        const { error: clinicErr } = await sb.from("clinics").insert({
            owner_id: data.user.id,
            clinic_name: clinicInfo.name,
            doctor_name: clinicInfo.doctor,
            phone: clinicInfo.phone,
            address: clinicInfo.address,
            slogan: clinicInfo.slogan
        });
        if (clinicErr) throw clinicErr;
    }
    return data;
}

async function signInClinic(email, password) {
    if (!sb) throw new Error("Supabase client not initialized");
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
}

async function signOutClinic() {
    if (!sb) return;
    await sb.auth.signOut();
}

async function getCurrentClinic() {
    if (!sb) return null;
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return null;
    const { data, error } = await sb.from("clinics").select("*").eq("owner_id", user.id).single();
    if (error) return null;
    return data;
}

async function logAuditAction(clinicId, action, patientId = null, details = {}) {
    if (!sb) return;
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    await sb.from("audit_logs").insert({
        clinic_id: clinicId,
        actor_id: user.id,
        patient_id: patientId,
        action,
        details
    });
}

async function savePatientToCloud(patientPayload) {
    const clinic = await getCurrentClinic();
    if (!clinic) throw new Error("Please sign in first");
    if (!patientPayload.consent_given) {
        throw new Error("Patient consent is required before saving health data");
    }
    const { data, error } = await sb.from("patients").insert({
        clinic_id: clinic.id,
        patient_code: patientPayload.code,
        full_name: patientPayload.name,
        age: patientPayload.age,
        gender: patientPayload.gender,
        weight_kg: patientPayload.weight,
        height_cm: patientPayload.height,
        activity_level: patientPayload.activity,
        medical_conditions: patientPayload.conditions || [],
        medical_history: patientPayload.history || "",
        consent_given: true,
        consent_at: new Date().toISOString()
    }).select().single();
    if (error) throw error;
    await logAuditAction(clinic.id, "create", data.id, { patient_code: data.patient_code });
    return data;
}

async function listClinicPatients() {
    const clinic = await getCurrentClinic();
    if (!clinic) return [];
    const { data, error } = await sb
        .from("patients")
        .select("*")
        .eq("clinic_id", clinic.id)
        .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
}

async function exportPatientDataJSON(patientId) {
    const clinic = await getCurrentClinic();
    if (!clinic) throw new Error("Please sign in first");
    const { data: patient, error } = await sb.from("patients").select("*").eq("id", patientId).single();
    if (error) throw error;
    const { data: plans } = await sb.from("meal_plans").select("*").eq("patient_id", patientId);
    await logAuditAction(clinic.id, "export", patientId);
    return JSON.stringify({ patient, meal_plans: plans || [], exported_at: new Date().toISOString() }, null, 2);
}

async function deletePatientFromCloud(patientId) {
    const clinic = await getCurrentClinic();
    if (!clinic) throw new Error("Please sign in first");
    await logAuditAction(clinic.id, "delete", patientId);
    const { error } = await sb.from("patients").delete().eq("id", patientId);
    if (error) throw error;
}

async function redeemSubscriptionCodeCloud(code) {
    if (!sb) throw new Error("Supabase client not initialized");
    const { data, error } = await sb.rpc("redeem_activation_code", { p_code: code });
    if (error) throw error;
    return data;
}

async function analyzeMealPlateViaEdge(imageBase64, mimeType, lang = "ar") {
    if (!sb) throw new Error("Supabase client not initialized");
    const { data, error } = await sb.functions.invoke("analyze-plate", {
        body: { imageBase64, mimeType, lang }
    });
    if (error) throw error;
    return data;
}