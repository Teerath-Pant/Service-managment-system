export const PartnerProfile = "PartnerProfile";

// import { rpc } from "@shared/lib/rpc";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { useState, useEffect } from "react";
// import { createFileRoute } from "@tanstack/react-router";
// import * as z from "zod";
// import type { PartnerProfileOutput } from "@repo/schemas/partner-profile";

// import {
//   User,
//   MapPin,
//   Briefcase,
//   FileText,
//   UploadCloud,
//   Clock,
//   UserCheck,
//   Save,
//   X,
//   Star,
//   Percent,
//   CheckCircle,
//   AlertCircle,
// } from "lucide-react";
// import { authClient } from "@shared/lib/auth-client";

// export const Route = createFileRoute("/profile")({
//   component: PartnerProfile,
// });

// interface ExtraProfileFields {
//   skills: string;
//   languages: string;
//   serviceArea: string;
// }

// interface PartnerProfileUpdatePayload {
//   id: string;
//   fullName: string;
//   phone: string;
//   alternatePhone: string | null;
//   bio: string | null;
//   experienceYears: number;
//   onlineStatus: boolean;
//   skills: string;
//   languages: string;
//   serviceArea: string;
// }

// const updatePartnerSchema = z.object({
//   fullName: z
//     .string()
//     .min(3, "Full name must be at least 3 characters long")
//     .max(50, "Name is too long"),
//   phone: z
//     .string()
//     .regex(
//       /^[6-9]\d{9}$/,
//       "Please enter a valid 10-digit Indian phone number",
//     ),
//   alternatePhone: z
//     .string()
//     .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit phone number")
//     .optional()
//     .or(z.literal("")),
//   bio: z
//     .string()
//     .max(500, "Bio cannot exceed 500 characters")
//     .optional()
//     .or(z.literal("")),
//   experienceYears: z
//     .number("Experience must be a number")
//     .min(0, "Experience cannot be negative")
//     .max(50, "Invalid experience years"),
//   skills: z.string().min(2, "Skills are required"),
//   languages: z.string().min(2, "Languages are required"),
//   serviceArea: z.string().min(2, "Service Area is required"),
// });

// function PartnerProfile() {
//   const queryClient = useQueryClient();
//   const { data: sessionData } = authClient.useSession();
//   const [isEditing, setIsEditing] = useState(false);

//   // Form States
//   const [fullName, setFullName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [alternatePhone, setAlternatePhone] = useState("");
//   const [bio, setBio] = useState("");
//   const [experienceYears, setExperienceYears] = useState<number>(0);
//   const [skills, setSkills] = useState("");
//   const [languages, setLanguages] = useState("");
//   const [serviceArea, setServiceArea] = useState("");
//   const [onlineStatus, setOnlineStatus] = useState(false);

//   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

//   const myProfileQuery = rpc.partners.profile.getMy.queryOptions();
//   const { data: myProfile, isLoading } = useQuery(myProfileQuery);

//   const updateProfileMutation = useMutation(
//     rpc.partners.profile.updateProfile.mutationOptions({
//       onSuccess: async () => {
//         await queryClient.invalidateQueries({
//           queryKey: myProfileQuery.queryKey,
//         });
//         setIsEditing(false);
//         setFormErrors({});
//       },
//     }),
//   );

//   useEffect(() => {
//     if (myProfile) {
//       setFullName(myProfile.fullName);
//       setPhone(myProfile.phone);
//       setAlternatePhone(myProfile.alternatePhone ?? "");
//       setBio(myProfile.bio ?? "");
//       setExperienceYears(myProfile.experienceYears);
//       setOnlineStatus(myProfile.onlineStatus);

//       // TODO: replace once skills/languages/serviceArea are on PartnerProfileOutput
//       const extra = myProfile as PartnerProfileOutput & Partial<ExtraProfileFields>;
//       setSkills(
//         Array.isArray(extra.skills) ? extra.skills.join(", ") : (extra.skills ?? ""),
//       );
//       setLanguages(
//         Array.isArray(extra.languages)
//           ? extra.languages.join(", ")
//           : (extra.languages ?? ""),
//       );
//       setServiceArea(
//         Array.isArray(extra.serviceArea)
//           ? extra.serviceArea.join(", ")
//           : (extra.serviceArea ?? ""),
//       );
//     }
//   }, [myProfile]);

//   const handleSave = () => {
//     if (!myProfile) return;
//     setFormErrors({});

//     const cleanData = {
//       fullName: fullName.trim(),
//       phone: phone.trim(),
//       alternatePhone: alternatePhone.trim(),
//       bio: bio.trim(),
//       experienceYears,
//       skills: skills.trim(),
//       languages: languages.trim(),
//       serviceArea: serviceArea.trim(),
//     };

//     const result = updatePartnerSchema.safeParse(cleanData);

//     if (!result.success) {
//       const errorsObj: Record<string, string> = {};
//       result.error.issues.forEach((issue) => {
//         const path = String(issue.path[0]);
//         errorsObj[path] = issue.message;
//       });
//       setFormErrors(errorsObj);
//       return;
//     }

//     // TODO: extend UpdatePartnerProfileInput with skills/languages/serviceArea
//     // once the backend schema supports them, then remove this intersection type.
//     const payload: PartnerProfileUpdatePayload = {
//       id: myProfile.id,
//       fullName: result.data.fullName,
//       phone: result.data.phone,
//       alternatePhone: result.data.alternatePhone ?? null,
//       bio: result.data.bio ?? null,
//       experienceYears: result.data.experienceYears,
//       onlineStatus,
//       skills: result.data.skills,
//       languages: result.data.languages,
//       serviceArea: result.data.serviceArea,
//     };

//     updateProfileMutation.mutate(payload);
//   };

//   const handleCancel = () => {
//     if (myProfile) {
//       setFullName(myProfile.fullName);
//       setPhone(myProfile.phone);
//       setAlternatePhone(myProfile.alternatePhone ?? "");
//       setBio(myProfile.bio ?? "");
//       setExperienceYears(myProfile.experienceYears);
//       setOnlineStatus(myProfile.onlineStatus);
//     }
//     setFormErrors({});
//     setIsEditing(false);
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ff8f00]" />
//       </div>
//     );
//   }

//   if (!myProfile) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
//         <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-sm border border-slate-100">
//           <p className="text-slate-500 font-medium">
//             No partner profile data found.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <h1>hellow world</h1>
//     // <div className="min-h-screen bg-slate-50/50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
//     //   <div className="max-w-6xl mx-auto space-y-6">
//     //     {/* Dynamic Header Toolbar */}
//     //     <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//     //       <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
//     //         Profile Management
//     //       </h1>
//     //       {isEditing ? (
//     //         <div className="flex items-center gap-2 w-full sm:w-auto">
//     //           <button
//     //             onClick={handleCancel}
//     //             disabled={updateProfileMutation.isPending}
//     //             className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm transition"
//     //           >
//     //             <X size={16} /> Cancel
//     //           </button>
//     //           <button
//     //             onClick={handleSave}
//     //             disabled={updateProfileMutation.isPending}
//     //             className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#ff8f00] text-white font-bold rounded-xl text-sm transition shadow-md shadow-orange-500/10 active:scale-95"
//     //           >
//     //             <Save size={16} />{" "}
//     //             {updateProfileMutation.isPending
//     //               ? "Saving..."
//     //               : "Save Changes"}
//     //           </button>
//     //         </div>
//     //       ) : (
//     //         <button
//     //           onClick={() => {
//     //             setIsEditing(true);
//     //           }}
//     //           className="px-6 py-2.5 rounded-xl font-bold text-white bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-md shadow-orange-500/10 transition-all active:scale-95"
//     //         >
//     //           Edit Profile
//     //         </button>
//     //       )}
//     //     </div>

//     //     {/* Profile Identity Widget */}
//     //     <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
//     //       <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/60 rounded-full blur-3xl -z-10" />

//     //       <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
//     //         <div className="relative">
//     //           <img
//     //             src={sessionData?.user.image ?? "/user.jpg"}
//     //             alt="Profile"
//     //             className="w-28 h-28 rounded-full object-cover border-4 border-slate-50 shadow-sm"
//     //           />
//     //           <button className="absolute bottom-0 right-0 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center border-2 border-white hover:bg-orange-600 transition shadow-sm">
//     //             <UploadCloud size={14} />
//     //           </button>
//     //         </div>

//     //         <div className="space-y-1.5">
//     //           <div className="flex flex-col sm:flex-row items-center gap-2">
//     //             <h2 className="text-2xl font-bold text-slate-800">
//     //               {myProfile.fullName}
//     //             </h2>
//     //             {myProfile.approvalStatus === "approved" ? (
//     //               <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100">
//     //                 <CheckCircle size={12} /> Approved Partner
//     //               </span>
//     //             ) : (
//     //               <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-100">
//     //                 <AlertCircle size={12} /> Pending Approval
//     //               </span>
//     //             )}
//     //           </div>
//     //           <p className="text-sm text-slate-500 font-medium">
//     //             Workspace Status Profile
//     //           </p>
//     //         </div>
//     //       </div>

//     //       {/* Interactive Online/Offline System Switch */}
//     //       <div className="flex items-center bg-slate-100/80 border border-slate-200/60 rounded-xl p-1">
//     //         <button
//     //           onClick={() => {
//     //             setOnlineStatus(true);
//     //           }}
//     //           disabled={!isEditing}
//     //           className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
//     //             onlineStatus
//     //               ? "bg-white text-emerald-600 shadow-sm"
//     //               : "text-slate-400 opacity-60"
//     //           }`}
//     //         >
//     //           Online
//     //         </button>
//     //         <button
//     //           onClick={() => {
//     //             setOnlineStatus(false);
//     //           }}
//     //           disabled={!isEditing}
//     //           className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
//     //             onlineStatus
//     //               ? "text-slate-400 opacity-60"
//     //               : "bg-white text-rose-600 shadow-sm"
//     //           }`}
//     //         >
//     //           Offline
//     //         </button>
//     //       </div>
//     //     </div>

//     //     {/* 3-Column Layout Matrix Grid */}
//     //     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//     //       {/* Main Left: 2 Columns Matrix */}
//     //       <div className="lg:col-span-2 space-y-6">
//     //         {/* Section: Personal Details */}
//     //         <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
//     //           <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2">
//     //             <User size={18} className="text-[#ff8f00]" /> Personal Details
//     //           </h3>

//     //           <div className="grid sm:grid-cols-2 gap-5">
//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Full Name
//     //               </label>
//     //               {isEditing ? (
//     //                 <div>
//     //                   <input
//     //                     type="text"
//     //                     value={fullName}
//     //                     onChange={(e) => {
//     //                       setFullName(e.target.value);
//     //                     }}
//     //                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.fullName ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                   />
//     //                   {formErrors.fullName && (
//     //                     <p className="text-red-500 text-xs font-medium mt-1">
//     //                       {formErrors.fullName}
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               ) : (
//     //                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//     //                   {myProfile.fullName}
//     //                 </p>
//     //               )}
//     //             </div>

//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Email Address
//     //               </label>
//     //               <p className="text-sm font-semibold text-slate-500 bg-slate-100/50 px-3 py-2.5 rounded-xl border border-slate-200 font-mono select-all">
//     //                 {sessionData?.user.email ?? "No email bound"}
//     //               </p>
//     //             </div>
//     //           </div>

//     //           <div className="grid sm:grid-cols-2 gap-5">
//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Primary Phone
//     //               </label>
//     //               {isEditing ? (
//     //                 <div>
//     //                   <input
//     //                     type="tel"
//     //                     value={phone}
//     //                     onChange={(e) => {
//     //                       setPhone(e.target.value);
//     //                     }}
//     //                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.phone ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                   />
//     //                   {formErrors.phone && (
//     //                     <p className="text-red-500 text-xs font-medium mt-1">
//     //                       {formErrors.phone}
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               ) : (
//     //                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//     //                   {myProfile.phone}
//     //                 </p>
//     //               )}
//     //             </div>

//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Alternate Phone
//     //               </label>
//     //               {isEditing ? (
//     //                 <div>
//     //                   <input
//     //                     type="tel"
//     //                     value={alternatePhone}
//     //                     onChange={(e) => {
//     //                       setAlternatePhone(e.target.value);
//     //                     }}
//     //                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.alternatePhone ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                     placeholder="Optional"
//     //                   />
//     //                   {formErrors.alternatePhone && (
//     //                     <p className="text-red-500 text-xs font-medium mt-1">
//     //                       {formErrors.alternatePhone}
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               ) : (
//     //                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//     //                   {myProfile.alternatePhone ?? "Not Added"}
//     //                 </p>
//     //               )}
//     //             </div>
//     //           </div>
//     //         </div>

//     //         {/* Section: Professional Details */}
//     //         <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
//     //           <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2">
//     //             <Briefcase size={18} className="text-[#ff8f00]" /> Professional
//     //             Experience
//     //           </h3>

//     //           <div className="space-y-1.5">
//     //             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //               Bio / Profile Narrative
//     //             </label>
//     //             {isEditing ? (
//     //               <div>
//     //                 <textarea
//     //                   rows={3}
//     //                   value={bio}
//     //                   onChange={(e) => {
//     //                     setBio(e.target.value);
//     //                   }}
//     //                   className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.bio ? "border-red-300 focus:border-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                 />
//     //                 {formErrors.bio && (
//     //                   <p className="text-red-500 text-xs font-medium mt-1">
//     //                     {formErrors.bio}
//     //                   </p>
//     //                 )}
//     //               </div>
//     //             ) : (
//     //               <p className="text-sm font-medium text-slate-600 leading-relaxed bg-slate-50/40 p-3 rounded-xl border border-slate-100 whitespace-pre-wrap">
//     //                 {myProfile.bio ?? "No description loaded."}
//     //               </p>
//     //             )}
//     //           </div>

//     //           <div className="grid sm:grid-cols-2 gap-5">
//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Experience (Years)
//     //               </label>
//     //               {isEditing ? (
//     //                 <div>
//     //                   <input
//     //                     type="number"
//     //                     min={0}
//     //                     value={experienceYears}
//     //                     onChange={(e) => {
//     //                       setExperienceYears(Number(e.target.value));
//     //                     }}
//     //                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.experienceYears ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                   />
//     //                   {formErrors.experienceYears && (
//     //                     <p className="text-red-500 text-xs font-medium mt-1">
//     //                       {formErrors.experienceYears}
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               ) : (
//     //                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//     //                   {myProfile.experienceYears} Years
//     //                 </p>
//     //               )}
//     //             </div>

//     //             <div className="space-y-1.5">
//     //               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //                 Skills Core
//     //               </label>
//     //               {isEditing ? (
//     //                 <div>
//     //                   <input
//     //                     type="text"
//     //                     value={skills}
//     //                     onChange={(e) => {
//     //                       setSkills(e.target.value);
//     //                     }}
//     //                     placeholder="e.g. Plumbing, Leak Repair"
//     //                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.skills ? "border-red-300 focus:border-red-500" : "border-slate-200 focus:border-[#ff8f00]"}`}
//     //                   />
//     //                   {formErrors.skills && (
//     //                     <p className="text-red-500 text-xs font-medium mt-1">
//     //                       {formErrors.skills}
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               ) : (
//     //                 <div className="flex flex-wrap gap-1.5 pt-1">
//     //                   {skills ? (
//     //                     skills.split(",").map((s) => (
//     //                       <span
//     //                         key={s.trim()}
//     //                         className="bg-orange-50 text-[#e68000] text-xs font-semibold px-2.5 py-1 rounded-md border border-orange-100"
//     //                       >
//     //                         {s.trim()}
//     //                       </span>
//     //                     ))
//     //                   ) : (
//     //                     <p className="text-sm text-slate-400 font-medium">
//     //                       No skills set
//     //                     </p>
//     //                   )}
//     //                 </div>
//     //               )}
//     //             </div>
//     //           </div>

//     //           <div className="space-y-1.5">
//     //             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//     //               Languages Known
//     //             </label>
//     //             {isEditing ? (
//     //               <div>
//     //                 <input
//     //                   type="text"
//     //                   value={languages}
//     //                   onChange={(e) => {
//     //                     setLanguages(e.target.value);
//     //                   }}
//     //                   placeholder="e.g. Hindi, English"
//     //                   className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${formErrors.languages ? "border-red-300" : "border-slate-200"}`}
//     //                 />
//     //               </div>
//     //             ) : (
//     //               <div className="flex flex-wrap gap-1.5 pt-1">
//     //                 {languages ? (
//     //                   languages.split(",").map((l) => (
//     //                     <span
//     //                       key={l.trim()}
//     //                       className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-md"
//     //                     >
//     //                       {l.trim()}
//     //                     </span>
//     //                   ))
//     //                 ) : (
//     //                   <p className="text-sm text-slate-400 font-medium">
//     //                     None configured
//     //                   </p>
//     //                 )}
//     //               </div>
//     //             )}
//     //           </div>
//     //         </div>
//     //       </div>

//     //       {/* Right Layout Module: Performance & Upload Containers */}
//     //       <div className="space-y-6">
//     //         {/* Box: Performance Analytics */}
//     //         <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
//     //           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 pb-2">
//     //             Metrics Summary
//     //           </h3>
//     //           <div className="flex items-center justify-between">
//     //             <div className="flex items-center gap-2">
//     //               <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-500">
//     //                 <Star size={16} fill="currentColor" />
//     //               </div>
//     //               <div>
//     //                 <p className="text-[10px] text-slate-400 font-semibold">
//     //                   Rating
//     //                 </p>
//     //                 <p className="text-sm font-bold text-slate-800">
//     //                   {myProfile.averageRating}
//     //                 </p>
//     //               </div>
//     //             </div>
//     //             <div className="text-right">
//     //               <p className="text-[10px] text-slate-400 font-semibold">
//     //                 Completed Jobs
//     //               </p>
//     //               <p className="text-sm font-bold text-slate-700">
//     //                 {myProfile.completedJobs}
//     //               </p>
//     //             </div>
//     //           </div>
//     //           <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
//     //             <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
//     //               <Percent size={16} />
//     //             </div>
//     //             <div>
//     //               <p className="text-[10px] text-slate-400 font-semibold">
//     //                 Platform Margin
//     //               </p>
//     //               <p className="text-sm font-bold text-slate-800">
//     //                 {myProfile.commissionPercentage}%
//     //               </p>
//     //             </div>
//     //           </div>
//     //         </div>

//     //         {/* Box: Service Area Routing */}
//     //         <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
//     //           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
//     //             <MapPin size={14} className="text-orange-500" /> Operational
//     //             Area
//     //           </h3>
//     //           {isEditing ? (
//     //             <div>
//     //               <input
//     //                 type="text"
//     //                 value={serviceArea}
//     //                 onChange={(e) => {
//     //                   setServiceArea(e.target.value);
//     //                 }}
//     //                 className="w-full text-sm font-medium bg-slate-50/50 px-3 py-2 border rounded-xl"
//     //               />
//     //             </div>
//     //           ) : (
//     //             <p className="text-sm font-semibold text-slate-700 bg-slate-50 p-2 rounded-xl text-center border font-mono">
//     //               {serviceArea || "Global Area"}
//     //             </p>
//     //           )}
//     //         </div>

//     //         {/* Box: Compliance Documents Upload Block */}
//     //         <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
//     //           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
//     //             Compliance Assets
//     //           </h3>

//     //           <div className="space-y-3">
//     //             <div>
//     //               <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">
//     //                 Identity File 1
//     //               </label>
//     //               <div className="border border-dashed border-slate-200 rounded-xl p-3 bg-slate-50/50 text-center cursor-pointer hover:bg-slate-50">
//     //                 <FileText
//     //                   size={20}
//     //                   className="mx-auto text-slate-300 mb-1"
//     //                 />
//     //                 <span className="text-xs font-semibold text-orange-500">
//     //                   Upload document
//     //                 </span>
//     //               </div>
//     //             </div>

//     //             <div>
//     //               <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">
//     //                 Identity File 2
//     //               </label>
//     //               <div className="border border-dashed border-slate-200 rounded-xl p-3 bg-slate-50/50 text-center cursor-pointer hover:bg-slate-50">
//     //                 <FileText
//     //                   size={20}
//     //                   className="mx-auto text-slate-300 mb-1"
//     //                 />
//     //                 <span className="text-xs font-semibold text-orange-500">
//     //                   Upload document
//     //                 </span>
//     //               </div>
//     //             </div>
//     //           </div>

//     //           <div className="pt-3 border-t border-slate-100 space-y-2">
//     //             <div>
//     //               <p className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
//     //                 <UserCheck size={10} /> Account Registration ID
//     //               </p>
//     //               <p className="text-[11px] font-mono text-slate-600 bg-slate-50 p-1.5 rounded-md mt-0.5 overflow-x-auto">
//     //                 {myProfile.id}
//     //               </p>
//     //             </div>
//     //             <div>
//     //               <p className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
//     //                 <Clock size={10} /> Profile Sync Timestamp
//     //               </p>
//     //               <p className="text-[11px] font-mono text-slate-600 bg-slate-50 p-1.5 rounded-md mt-0.5 overflow-x-auto">
//     //                 {new Date(myProfile.updatedAt).toLocaleString("en-US", {
//     //                   dateStyle: "short",
//     //                   timeStyle: "short",
//     //                 })}
//     //               </p>
//     //             </div>
//     //           </div>
//     //         </div>
//     //       </div>
//     //     </div>
//     //   </div>
//     // </div>
//   );
// }

// export default PartnerProfile;