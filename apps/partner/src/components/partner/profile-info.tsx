export const profile_info = "profile_info"

// import React, { useState, useEffect } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { rpc } from "@shared/lib/rpc";
// import {
//   User,
//   Briefcase,
//   Phone,
//   FileText,
//   AlertCircle,
//   Save,
//   X,
//   Edit2,
// } from "lucide-react";

// import {z} from "zod";

// interface ProfileInfoProps {
//   myProfile: any;
//   sessionData: any;
//   myProfileQueryKey: any;
// }
// const updatePartnerSchema = z.object({
//   fullName: z
//     .string()
//     .min(3, "Full name must be at least 3 characters long")
//     .max(50, "Name is too long"),
//   phone: z
//     .string()
//     .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian phone number"),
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
// });

// const ProfileInfo: React.FC<ProfileInfoProps> = ({
//   myProfile,
//   sessionData,
//   myProfileQueryKey,
// }) => {
//   const queryClient = useQueryClient();
//   const [isEditing, setIsEditing] = useState(false);

//   // Local Form States
//   const [fullName, setFullName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [alternatePhone, setAlternatePhone] = useState("");
//   const [bio, setBio] = useState("");
//   const [experienceYears, setExperienceYears] = useState<number>(0);

//   // Local Error State
//   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

//   // Mutation Inside Component
//   const updateProfileMutation = useMutation(
//     rpc.partners.profile.updateProfile.mutationOptions({
//       onSuccess: () => {
//         queryClient.invalidateQueries({
//           queryKey: myProfileQueryKey,
//         });
//         setIsEditing(false);
//         setFormErrors({});
//       },
//     }),
//   );

//   // Sync state with incoming profile data
//   const syncData = () => {
//     if (myProfile) {
//       setFullName(myProfile.fullName || "");
//       setPhone(myProfile.phone || "");
//       setAlternatePhone(myProfile.alternatePhone || "");
//       setBio(myProfile.bio || "");
//       setExperienceYears(myProfile.experienceYears || 0);
//     }
//   };

//   useEffect(() => {
//     syncData();
//   }, [myProfile]);

//   // 1. Updated handleSave according to your exact updateSchema
// //   const handleSave = () => {
// //     setFormErrors({});
// //     const errorsObj: Record<string, string> = {};

// //     // क्लाइंट-साइड बेसिक वैलिडेशन (चूँकि आपका स्कीमा सब कुछ ऑप्शनल रखता है, हम यहाँ चेक कर रहे हैं)
// //     const cleanFullName = fullName.trim();
// //     const cleanPhone = phone.trim();

// //     if (cleanFullName.length < 3) {
// //       errorsObj.fullName = "Full name must be at least 3 characters long";
// //     }
// //     if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
// //       errorsObj.phone = "Please enter a valid 10-digit Indian phone number";
// //     }
// //     if (alternatePhone.trim() && !/^[6-9]\d{9}$/.test(alternatePhone.trim())) {
// //       errorsObj.alternatePhone =
// //         "Please enter a valid 10-digit alternate phone number";
// //     }
// //     if (Number(experienceYears) < 0 || Number(experienceYears) > 50) {
// //       errorsObj.experienceYears = "Invalid experience years";
// //     }

// //     if (Object.keys(errorsObj).length > 0) {
// //       setFormErrors(errorsObj);
// //       return; // म्यूशन रोकें
// //     }

// //     // 2. आपके स्कीमा के स्ट्रक्चर के हिसाब से पेलोड भेजना
// //     updateProfileMutation.mutate({
// //       id: myProfile.id, // z.ZodUUID (Required)
// //       fullName: cleanFullName,
// //       phone: cleanPhone,
// //       alternatePhone: alternatePhone.trim() || null, // z.ZodNullable के लिए null
// //       bio: bio.trim() || null, // z.ZodNullable के लिए null
// //       experienceYears: Number(experienceYears),
// //     });
// //   };

// const handleSave = () => {
//   setFormErrors({});

//   // 1. डेटा को पेलोड के लिए तैयार करें
//   const cleanData = {
//     id: myProfile.id, // z.ZodUUID (Required)
//     fullName: fullName.trim() || undefined, // empty होने पर undefined ताकि Schema हैंडल करे
//     phone: phone.trim() || undefined,
//     alternatePhone: alternatePhone.trim() || null, // Nullable के लिए null
//     bio: bio.trim() || null, // Nullable के लिए null
//     experienceYears:
//       experienceYears === 0 ? undefined : Number(experienceYears),
//   };

//   // 2. डायरेक्ट आपके RPC/Backend स्कीमा से वैलिडेट करें
//   // (यहाँ अपने प्रोजेक्ट के अनुसार सही स्कीमा का पाथ लिखें, जैसे: rpc.partners.profile.updateProfile.schema)
//   const schema = updatePartnerSchema;

//   if (schema) {
//     const result = schema.safeParse(cleanData);

//     if (!result.success) {
//       // अगर Validation फेल होता है तो एरर्स को मैप करें
//       const errorsObj: Record<string, string> = {};
//       result.error.issues.forEach((issue) => {
//         const path = issue.path[0] as string;
//         errorsObj[path] = issue.message;
//       });
//       setFormErrors(errorsObj);
//       return; 
//     }
//   }

//   // 3. Validation पास होने पर म्यूटेशन ट्रिगर करें
//   updateProfileMutation.mutate(cleanData);
// };

//   const handleCancel = () => {
//     syncData();
//     setFormErrors({});
//     setIsEditing(false);
//   };

//   return (
//     <div className="lg:col-span-2 space-y-6">
//       <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-8 relative">
//         {/* Absolute Top-Right Inline Actions Section */}
//         <div className="absolute top-6 right-6 md:top-8 md:right-8 z-10">
//           {!isEditing ? (
//             <button
//               onClick={() => setIsEditing(true)}
//               className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-orange-50 text-orange-600 hover:bg-orange-100/80 rounded-xl transition-all"
//             >
//               <Edit2 size={14} /> Edit Details
//             </button>
//           ) : (
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={handleCancel}
//                 disabled={updateProfileMutation.isPending}
//                 className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-xl transition"
//               >
//                 <X size={14} /> Cancel
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={updateProfileMutation.isPending}
//                 className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-orange-500 text-white hover:bg-orange-600 rounded-xl transition shadow-sm"
//               >
//                 <Save size={14} />{" "}
//                 {updateProfileMutation.isPending ? "Saving..." : "Save"}
//               </button>
//             </div>
//           )}
//         </div>

//         {/* BLOCK 1: Personal Details */}
//         <div className="space-y-5">
//           <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2 max-w-[70%]">
//             <User size={18} className="text-[#ff8f00]" /> Personal Details
//           </h3>

//           <div className="grid sm:grid-cols-2 gap-5">
//             {/* Full Name */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                 Full Name
//               </label>
//               {isEditing ? (
//                 <div>
//                   <input
//                     type="text"
//                     value={fullName}
//                     onChange={(e) => setFullName(e.target.value)}
//                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//                       formErrors.fullName
//                         ? "border-red-300 focus:border-red-500 focus:ring-red-500"
//                         : "border-slate-200 focus:border-[#ff8f00]"
//                     }`}
//                   />
//                   {formErrors.fullName && (
//                     <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//                       <AlertCircle size={12} /> {formErrors.fullName}
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//                   {myProfile.fullName}
//                 </p>
//               )}
//             </div>

//             {/* Email Address */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                 Email Address
//               </label>
//               <p className="text-sm font-semibold text-slate-500 bg-slate-100/50 px-3 py-2.5 rounded-xl border border-slate-200 font-mono select-all">
//                 {sessionData?.user.email || "No email bound"}
//               </p>
//             </div>
//           </div>

//           <div className="grid sm:grid-cols-2 gap-5">
//             {/* Primary Phone */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                 Primary Phone
//               </label>
//               {isEditing ? (
//                 <div>
//                   <input
//                     type="tel"
//                     value={phone}
//                     onChange={(e) => setPhone(e.target.value)}
//                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//                       formErrors.phone
//                         ? "border-red-300 focus:border-red-500 focus:ring-red-500"
//                         : "border-slate-200 focus:border-[#ff8f00]"
//                     }`}
//                   />
//                   {formErrors.phone && (
//                     <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//                       <AlertCircle size={12} /> {formErrors.phone}
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//                   {myProfile.phone}
//                 </p>
//               )}
//             </div>

//             {/* Alternate Phone */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                 Alternate Phone
//               </label>
//               {isEditing ? (
//                 <div>
//                   <input
//                     type="tel"
//                     value={alternatePhone}
//                     onChange={(e) => setAlternatePhone(e.target.value)}
//                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//                       formErrors.alternatePhone
//                         ? "border-red-300 focus:border-red-500 focus:ring-red-500"
//                         : "border-slate-200 focus:border-[#ff8f00]"
//                     }`}
//                     placeholder="Optional"
//                   />
//                   {formErrors.alternatePhone && (
//                     <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//                       <AlertCircle size={12} /> {formErrors.alternatePhone}
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//                   {myProfile.alternatePhone || "Not Added"}
//                 </p>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* BLOCK 2: Professional Experience */}
//         <div className="space-y-5">
//           <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2">
//             <Briefcase size={18} className="text-[#ff8f00]" /> Professional
//             Experience
//           </h3>

//           {/* Bio Narrative */}
//           <div className="space-y-1.5">
//             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               Bio / Profile Narrative
//             </label>
//             {isEditing ? (
//               <div>
//                 <textarea
//                   rows={3}
//                   value={bio}
//                   onChange={(e) => setBio(e.target.value)}
//                   className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//                     formErrors.bio
//                       ? "border-red-300 focus:border-red-500 focus:ring-red-500"
//                       : "border-slate-200 focus:border-[#ff8f00]"
//                   }`}
//                 />
//                 {formErrors.bio && (
//                   <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//                     <AlertCircle size={12} /> {formErrors.bio}
//                   </p>
//                 )}
//               </div>
//             ) : (
//               <p className="text-sm font-medium text-slate-600 leading-relaxed bg-slate-50/40 p-3 rounded-xl border border-slate-100 whitespace-pre-wrap">
//                 {myProfile.bio || "No description loaded."}
//               </p>
//             )}
//           </div>

//           <div className="grid sm:grid-cols-2 gap-5">
//             {/* Experience (Years) */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//                 Experience (Years)
//               </label>
//               {isEditing ? (
//                 <div>
//                   <input
//                     type="number"
//                     min={0}
//                     value={experienceYears}
//                     onChange={(e) => setExperienceYears(Number(e.target.value))}
//                     className={`w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
//                       formErrors.experienceYears
//                         ? "border-red-300 focus:border-red-500 focus:ring-red-500"
//                         : "border-slate-200 focus:border-[#ff8f00]"
//                     }`}
//                   />
//                   {formErrors.experienceYears && (
//                     <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
//                       <AlertCircle size={12} /> {formErrors.experienceYears}
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 <p className="text-sm font-semibold text-slate-800 bg-slate-50/40 px-3 py-2.5 rounded-xl border border-slate-100">
//                   {myProfile.experienceYears} Years
//                 </p>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfileInfo;
// export const ProfileInfo = () => {
//   return null
// }