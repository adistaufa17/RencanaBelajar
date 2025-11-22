import { useState, useEffect } from "react";
import { BookOpen, Plus, Search, Edit2, Trash2, Check, Target, Calendar, Clock, Award, User, Trophy, Flame, Star, TrendingUp, BookMarked } from "lucide-react";


function App() {
  const [plans, setPlans] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    mapel: "",
    hari: "",
    jamMulai: "",
    jamSelesai: "",
    target: "",
    catatan: "",
  });
  const [editIndex, setEditIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleOpenModal = () => {
    setForm({ mapel: "", hari: "", jamMulai: "", jamSelesai: "", target: "", catatan: "" });
    setEditIndex(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setForm({ mapel: "", hari: "", jamMulai: "", jamSelesai: "", target: "", catatan: "" });
    setEditIndex(null);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newData = {
      ...form,
      jam: `${form.jamMulai} - ${form.jamSelesai}`,
      target: form.target.split(",").map((item) => ({
        text: item.trim(),
        completed: false,
      })),
    };
    
    let updated;
    if (editIndex !== null) {
      updated = plans.map((plan, i) =>
        i === editIndex ? { ...newData, target: newData.target.map((t, ti) => ({
          text: t.text,
          completed: plans[editIndex].target[ti]?.completed || false
        }))} : plan
      );
    } else {
      updated = [...plans, newData];
    }
    
    setPlans(updated);
    await savePlans(updated);
    handleCloseModal();
  };

  const handleEdit = (index) => {
    const plan = plans[index];
    const jamSplit = plan.jam.split(" - "); 
    setForm({
      ...plan,
      jamMulai: jamSplit[0] || "",   
      jamSelesai: jamSplit[1] || "",  
      target: plan.target.map(t => t.text).join(", "),
    });
    setEditIndex(index);
    setIsModalOpen(true);
  };

  const handleDelete = async (index) => {
    const confirmDelete = window.confirm("Yakin ingin menghapus rencana ini?");
    if (confirmDelete) {
      const newPlans = plans.filter((_, i) => i !== index);
      setPlans(newPlans);
      await savePlans(newPlans);
    }
  };

  const [profile, setProfile] = useState({
    nama: "",
    sekolah: "",
    bio: "",
    foto: "",
    motto: "",
    targetHarian: 3,
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const plansResult = localStorage.getItem("plans");
        if (plansResult) {
          setPlans(JSON.parse(plansResult));
        }

        const profileResult = localStorage.getItem("profile");
        if (profileResult) {
          setProfile(JSON.parse(profileResult));
        }

    } catch (error) {
      console.log('Loading initial data');
    }
    setLoading(false);
  };

  const savePlans = async (plansData) => {
    localStorage.setItem("plans", JSON.stringify(plansData));
  };


 const saveProfile = async (profileData) => {
    localStorage.setItem("profile", JSON.stringify(profileData));
  };


  const toggleTarget = async (planIndex, targetIndex) => {
    const updated = plans.map((plan, i) => {
      if (i === planIndex) {
        const newTargets = plan.target.map((t, ti) => 
          ti === targetIndex ? { ...t, completed: !t.completed } : t
        );
        const allCompleted = newTargets.every(t => t.completed);
        if (allCompleted && !plan.target.every(t => t.completed)) {
          triggerConfetti();
        }
        return { ...plan, target: newTargets };
      }
      return plan;
    });
    setPlans(updated);
    await savePlans(updated);
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const getProgress = (targets) => {
    if (!targets.length) return 0;
    const completed = targets.filter(t => t.completed).length;
    return Math.round((completed / targets.length) * 100);
  };

  const filteredPlans = plans.filter((plan) =>
    plan.mapel.toLowerCase().includes(search.toLowerCase())
  );

  const totalProgress = plans.length > 0
    ? Math.round(plans.reduce((sum, plan) => sum + getProgress(plan.target), 0) / plans.length)
    : 0;

  const stats = {
    totalPlans: plans.length,
    totalTargets: plans.reduce((sum, plan) => sum + plan.target.length, 0),
    completedTargets: plans.reduce((sum, plan) => sum + plan.target.filter(t => t.completed).length, 0),
    completedPlans: plans.filter(plan => plan.target.length > 0 && plan.target.every(t => t.completed)).length,
  };

  const getBadges = () => {
    const badges = [];
    if (stats.completedPlans >= 1) badges.push({ icon: "🌟", name: "Pemula", desc: "Selesaikan 1 rencana" });
    if (stats.completedPlans >= 5) badges.push({ icon: "🔥", name: "Semangat", desc: "Selesaikan 5 rencana" });
    if (stats.completedPlans >= 10) badges.push({ icon: "💎", name: "Konsisten", desc: "Selesaikan 10 rencana" });
    if (stats.completedTargets >= 20) badges.push({ icon: "🏆", name: "Champion", desc: "Selesaikan 20 target" });
    if (totalProgress === 100 && plans.length > 0) badges.push({ icon: "⭐", name: "Perfectionist", desc: "100% Progress" });
    return badges;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-orange-500 animate-bounce mx-auto mb-4" />
          <p className="text-xl text-gray-600">Memuat Journey Belajar...</p>
        </div>
      </div>
    );
  }

  return (
    <div
        className="relative min-h-screen bg-cover bg-center"
  style={{ backgroundImage: "url('/belajar-bg.png')" }}
>
  {/* lingkaran glow */}
  <div className="absolute top-10 left-10 w-48 h-48 bg-orange-300/30 rounded-full blur-3xl"></div>
  <div className="absolute bottom-10 right-10 w-48 h-48 bg-pink-300/30 rounded-full blur-3xl"></div>

  <div className="relative p-4 md:p-8">
    { <div className="min-h-screen bg-gradient-to-br from-yellow-50/80 via-orange-50/70 to-pink-50/60 p-4 md:p-8">
        <div className="absolute top-4 right-4 z-40">
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="relative group"
          >
            <img
              src={profile.foto || "https://i.ibb.co/7n0L0kH/default-avatar.png"}
              alt="Profile"
              className="w-16 h-16 rounded-full object-cover border-4 border-gradient-to-r from-orange-400 to-pink-400 shadow-xl hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white fill-current" />
            </div>
            <div className="absolute top-full mt-2 right-0 bg-black/80 text-white text-xs px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Lihat Profil
            </div>
          </button>
        </div>

        {showConfetti && <Confetti />}
        
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 animate-fadeIn">
            <div className="flex items-center justify-center gap-3 mb-4">
              <BookOpen className="w-10 h-10 text-orange-500 animate-bounce" />
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                Journey Belajar
              </h1>
              <BookOpen className="w-10 h-10 text-pink-500 animate-bounce" style={{animationDelay: '0.2s'}} />
            </div>
            <p className="text-lg text-gray-600 italic mb-2">
              "Belajar untuk diri sendiri bukan untuk orang lain, jadi ayo belajar" 🌈
            </p>
            {profile.nama && (
              <p className="text-md text-gray-500 font-medium">
                Semangat belajar, {profile.nama}! 💪
              </p>
            )}
            
            {plans.length > 0 && (
              <div className="mt-6 bg-white/70 backdrop-blur-sm rounded-2xl p-6 inline-block shadow-lg border-2 border-orange-100">
                <div className="flex items-center gap-4">
                  <Award className="w-8 h-8 text-yellow-500" />
                  <div className="text-left">
                    <p className="text-sm text-gray-600 mb-1">Progress Keseluruhan</p>
                    <div className="flex items-center gap-3">
                      <div className="w-64 bg-gray-200 rounded-full h-4 shadow-inner">
                        <div 
                          className="bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 h-4 rounded-full transition-all duration-500 shadow-sm"
                          style={{width: `${totalProgress}%`}}
                        ></div>
                      </div>
                      <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                        {totalProgress}%
                      </span>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      <span>{stats.completedTargets}/{stats.totalTargets} target selesai</span>
                      <span>•</span>
                      <span>{stats.completedPlans} rencana selesai</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-6 animate-slideUp">
            <button
              onClick={handleOpenModal}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-400 to-pink-400 hover:from-orange-500 hover:to-pink-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
              Tambah Rencana
            </button>
            
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none bg-white/70 backdrop-blur-sm transition-all"
                placeholder="Cari mata pelajaran..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPlans.length === 0 ? (
              <div className="col-span-full text-center py-16 animate-fadeIn">
                <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                <p className="text-xl text-gray-400">
                  {plans.length === 0 ? "Belum ada rencana belajar 💡" : "Tidak ada hasil pencarian"}
                </p>
              </div>
            ) : (
              filteredPlans.map((plan, i) => {
                const progress = getProgress(plan.target);
                return (
                  <div
                    key={i}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-300 animate-scaleIn border-2 border-orange-100"
                    style={{animationDelay: `${i * 0.1}s`}}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">{plan.mapel}</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1 bg-blue-100 px-3 py-1 rounded-full">
                            <Calendar className="w-4 h-4" />
                            {plan.hari}
                          </span>
                          <span className="flex items-center gap-1 bg-green-100 px-3 py-1 rounded-full">
                            <Clock className="w-4 h-4" />
                            {plan.jam}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(i)}
                          className="p-2 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(i)}
                          className="p-2 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                          <Target className="w-4 h-4" />
                          Target Belajar
                        </span>
                        <span className="text-sm font-bold text-orange-500">{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{width: `${progress}%`}}
                        ></div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      {plan.target.map((t, ti) => (
                        <label
                          key={ti}
                          className="flex items-start gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg hover:from-yellow-100 hover:to-orange-100 cursor-pointer transition-all group"
                        >
                          <input
                            type="checkbox"
                            checked={t.completed}
                            onChange={() => toggleTarget(i, ti)}
                            className="mt-1 w-5 h-5 rounded border-2 border-orange-300 text-orange-500 focus:ring-2 focus:ring-orange-200 cursor-pointer"
                          />
                          <span className={`flex-1 transition-all ${t.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                            {t.text}
                          </span>
                          {t.completed && (
                            <Check className="w-5 h-5 text-green-500 animate-scaleIn" />
                          )}
                        </label>
                      ))}
                    </div>

                    {plan.catatan && (
                      <div className="bg-purple-50 rounded-lg p-3 border-l-4 border-purple-400">
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Catatan: </span>
                          {plan.catatan}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {isProfileOpen && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
              
              <div className="
                bg-gradient-to-br from-white via-pink-50 to-orange-50
                rounded-3xl p-8 w-full max-w-2xl shadow-2xl animate-scaleIn
                max-h-[90vh] overflow-y-auto
              ">
                
                {/* Tombol close */}
                <div className="text-center mb-6 relative">
                  <button
                    onClick={() => setIsProfileOpen(false)}
                    className="absolute top-0 right-0 text-gray-400 hover:text-gray-600 transition text-2xl"
                  >
                    ✕
                  </button>

                  {/* Foto Profil */}
                  <div className="relative inline-block mb-4">
                    <img
                      src={profile.foto || "https://i.ibb.co/7n0L0kH/default-avatar.png"}
                      className="w-32 h-32 mx-auto rounded-full object-cover border-4 border-gradient-to-r from-orange-400 to-pink-400 shadow-xl"
                      alt="Profile"
                    />
                    <div className="absolute bottom-0 right-0 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full p-2 shadow-lg">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent mb-2">
                    {profile.nama || "Profil Kamu"}
                  </h2>

                  {profile.sekolah && (
                    <p className="text-gray-600 text-sm mb-1">{profile.sekolah}</p>
                  )}

                  {profile.motto && (
                    <p className="text-gray-500 italic text-sm">"{profile.motto}"</p>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl p-4 text-center shadow-md">
                    <BookMarked className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-blue-700">{stats.totalPlans}</p>
                    <p className="text-xs text-blue-600">Rencana</p>
                  </div>

                  <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-xl p-4 text-center shadow-md">
                    <Check className="w-6 h-6 text-green-600 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-green-700">{stats.completedTargets}</p>
                    <p className="text-xs text-green-600">Target Selesai</p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl p-4 text-center shadow-md">
                    <Flame className="w-6 h-6 text-orange-600 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-orange-700">{stats.completedPlans}</p>
                    <p className="text-xs text-orange-600">Diselesaikan</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl p-4 text-center shadow-md">
                    <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-purple-700">{totalProgress}%</p>
                    <p className="text-xs text-purple-600">Progress</p>
                  </div>
                </div>

                {/* Badges */}
                {getBadges().length > 0 && (
                  <div className="mb-6 bg-white/70 rounded-2xl p-4 shadow-md">
                    <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Award className="w-5 h-5 text-yellow-500" />
                      Pencapaian Kamu
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {getBadges().map((badge, i) => (
                        <div
                          key={i}
                          className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-3 text-center border-2 border-yellow-200 shadow-sm hover:scale-105 transition-transform"
                        >
                          <div className="text-3xl mb-1">{badge.icon}</div>
                          <p className="font-bold text-sm text-gray-700">{badge.name}</p>
                          <p className="text-xs text-gray-500">{badge.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Edit Profil */}
                <div className="bg-white/70 rounded-2xl p-6 shadow-md mb-4">
                  <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Edit Profil
                  </h3>

                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <label className="inline-block bg-gradient-to-r from-pink-400 to-orange-400 hover:from-pink-500 hover:to-orange-500 text-white px-6 py-2 rounded-xl cursor-pointer transition shadow-md hover:shadow-lg">
                        📸 Ganti Foto
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                const updatedProfile = { ...profile, foto: reader.result };
                                setProfile(updatedProfile);
                                saveProfile(updatedProfile);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <input
                      type="text"
                      placeholder="Nama lengkap"
                      value={profile.nama}
                      onChange={(e) => {
                        const updated = { ...profile, nama: e.target.value };
                        setProfile(updated);
                        saveProfile(updated);
                      }}
                      className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:ring-pink-300"
                    />

                    <input
                      type="text"
                      placeholder="Sekolah / Kelas"
                      value={profile.sekolah}
                      onChange={(e) => {
                        const updated = { ...profile, sekolah: e.target.value };
                        setProfile(updated);
                        saveProfile(updated);
                      }}
                      className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:ring-pink-300"
                    />

                    <input
                      type="text"
                      placeholder="Motto / Quote favorit"
                      value={profile.motto}
                      onChange={(e) => {
                        const updated = { ...profile, motto: e.target.value };
                        setProfile(updated);
                        saveProfile(updated);
                      }}
                      className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:ring-pink-300"
                    />

                    <textarea
                      placeholder="Tuliskan bio kamu..."
                      value={profile.bio}
                      onChange={(e) => {
                        const updated = { ...profile, bio: e.target.value };
                        setProfile(updated);
                        saveProfile(updated);
                      }}
                      rows="3"
                      className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:ring-pink-300 resize-none"
                    />

                  </div>
                </div>

                {/* Bio */}
                {profile.bio && (
                  <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 mb-4 shadow-md border-l-4 border-purple-400">
                    <p className="text-gray-700 italic">"{profile.bio}"</p>
                  </div>
                )}

                {/* Button */}
                <button
                  onClick={async () => {
                    await saveProfile(profile);
                    setIsProfileOpen(false);
                  }}
                  className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white font-bold py-3 rounded-xl shadow-lg hover:scale-105 transition"
                >
                  ✓ Simpan & Tutup
                </button>

              </div>
            </div>
          )}


        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-gradient-to-br from-white to-orange-50 rounded-3xl p-8 w-full max-w-md shadow-2xl animate-scaleIn">
              <h2 className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                {editIndex !== null ? "✏️ Edit Rencana" : "🆕 Rencana Baru"}
              </h2>
              
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Mata Pelajaran"
                  name="mapel"
                  value={form.mapel}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                />
                
                <input
                  type="text"
                  placeholder="Hari (contoh: Senin)"
                  name="hari"
                  value={form.hari}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                />
                
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Jam Belajar</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      name="jamMulai"
                      value={form.jamMulai || ""}
                      onChange={(e) => setForm({ ...form, jamMulai: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                    />
                    <span className="text-gray-500 font-medium">-</span>
                    <input
                      type="time"
                      name="jamSelesai"
                      value={form.jamSelesai || ""}
                      onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <textarea
                  placeholder="Target belajar (pisahkan dengan koma)"
                  name="target"
                  value={form.target}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all resize-none"
                />
                
                <textarea
                  placeholder="Catatan tambahan..."
                  name="catatan"
                  value={form.catatan}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all resize-none"
                />
                
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSubmit}
                    className="flex-1 bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                  >
                    Simpan
                  </button>
                  <button
                    onClick={handleCloseModal}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: scale(0.9);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
          
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-out;
          }
          
          .animate-slideUp {
            animation: slideUp 0.6s ease-out;
          }
          
          .animate-scaleIn {
            animation: scaleIn 0.3s ease-out;
          }
        `}</style>
      </div>}
  </div>

     
    </div>
  );
  
}

function Confetti() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-3 h-3 animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-10px`,
            backgroundColor: ['#fbbf24', '#f97316', '#ec4899', '#8b5cf6', '#3b82f6'][Math.floor(Math.random() * 5)],
            animationDelay: `${Math.random() * 0.5}s`,
            animationDuration: `${2 + Math.random() * 2}s`
          }}
        />
      ))}
      <style>{`
        @keyframes confetti {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti linear forwards;
        }
      `}</style>
    </div>
  );
}

export default App;