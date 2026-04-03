import React, { useState, useEffect, useCallback } from 'react';

function LabInventory() {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [items, setItems] = useState([]);
    
    // Form state
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        type: 'reagent',
        tag: '',
        name: '',
        category: '',
        quantity: '',
        status: 'Optimal',
        dateField: ''
    });

    const fetchInventory = useCallback(async () => {
        if (!user || !user.id) return;
        try {
            const res = await fetch(`http://localhost:5000/heart/lab/inventory/${user.id}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setItems(data);
            } else {
                console.error("Failed to fetch inventory, expected array but got:", data);
                setItems([]);
            }
        } catch (error) { console.error(error); setItems([]); }
    }, [user]);

    useEffect(() => {
        fetchInventory();
    }, [fetchInventory]);

    const inventory = items.filter(i => i.type === 'reagent' || i.type === 'consumable');
    const equipment = items.filter(i => i.type === 'equipment');

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData, lab_id: user.id };
            const res = await fetch('http://localhost:5000/heart/lab/addInventory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                fetchInventory();
                setShowModal(false);
                setFormData({ type: 'reagent', tag: '', name: '', category: '', quantity: '', status: 'Optimal', dateField: '' });
            }
        } catch (error) { console.error(error); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this internal bio-asset?")) return;
        try {
            const res = await fetch(`http://localhost:5000/heart/lab/deleteInventory/${id}`, { method: 'DELETE' });
            if (res.ok) fetchInventory();
        } catch (error) { console.error(error); }
    };

    return (
        <div className="space-y-10 animate-fade-in pb-10">
            {/* Top Stat Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-200 flex flex-col justify-between hover:scale-105 transition-all duration-500">
                    <p className="text-[10px] font-black tracking-[0.2em] text-slate-600 uppercase leading-none mb-5">Tracked Bio-Assets</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-4xl font-black tracking-tighter text-slate-900">{items.length}</h3>
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">Items</span>
                    </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-amber-200 flex flex-col justify-between hover:scale-105 transition-all duration-500">
                    <p className="text-[10px] font-black tracking-[0.2em] text-amber-600 uppercase leading-none mb-5">Restock Required</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-4xl font-black tracking-tighter text-amber-500">
                            {inventory.filter(i => i.status === 'Low Stock' || i.status === 'Critical').length}
                        </h3>
                        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-tighter">Alerts</span>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-amber-100">
                        <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse"></span>
                        Action Needed
                    </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-200 flex flex-col justify-between hover:scale-105 transition-all duration-500">
                    <p className="text-[10px] font-black tracking-[0.2em] text-slate-600 uppercase leading-none mb-5">Equipment Status</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-4xl font-black tracking-tighter text-emerald-500">
                            {equipment.length > 0 ? Math.round((equipment.filter(e => e.status === 'Active').length / equipment.length)*100) : 100}%
                        </h3>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">Operational</span>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                        <span className="h-1.5 w-1.5 bg-current rounded-full"></span>
                        Calibrated
                    </div>
                </div>
            </div>

            {/* Reagents & Consumables Table */}
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/20 border border-slate-200 overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">BIO-CHEMICAL REAGENTS & CONSUMABLES</h3>
                        <p className="text-[10px] font-black text-slate-600 mt-1 uppercase tracking-widest leading-none">Inventory Stock Tracking</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg shadow-emerald-500/30">
                        + Receive Stock
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-600 text-[9px] font-black uppercase tracking-[0.2em]">
                                <th className="px-10 py-6">Asset ID</th>
                                <th className="px-10 py-6">Resource Profile</th>
                                <th className="px-10 py-6">Stock Level</th>
                                <th className="px-10 py-6">Expiry Info</th>
                                <th className="px-10 py-6">Status Indicator</th>
                                <th className="px-10 py-6 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                            {inventory.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-16 text-slate-400 font-bold uppercase tracking-widest text-xs">No active inventory tracked</td>
                                </tr>
                            ) : (
                                inventory.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-10 py-8 font-black text-slate-600 text-[10px] tracking-widest uppercase">{item.tag}</td>
                                        <td className="px-10 py-8">
                                            <p className="text-slate-900 font-black text-sm">{item.name}</p>
                                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1 italic">{item.category}</p>
                                        </td>
                                        <td className="px-10 py-8 text-slate-900 font-bold text-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-600 border border-rose-100">
                                                    <span className="material-icons text-sm">science</span>
                                                </div>
                                                {item.quantity}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-slate-700 text-xs font-bold uppercase">{item.dateField}</td>
                                        <td className="px-10 py-8">
                                            <span className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                                item.status === 'Optimal' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                                                item.status === 'Low Stock' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                                'bg-rose-50 text-rose-600 border-rose-100'
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <button onClick={() => handleDelete(item._id)} className="text-rose-500 hover:text-rose-700">
                                                <span className="material-icons text-lg">delete_outline</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Equipment Calibration Grid */}
            <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-3 pl-2">
                    <span className="h-2 w-8 bg-rose-500 rounded-full"></span>
                    CLINICAL EQUIPMENT STATUS
                </h3>
                {equipment.length === 0 ? (
                    <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-200 text-center text-slate-400 font-bold text-sm uppercase tracking-widest">
                        No internal equipment registered
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {equipment.map((eq, idx) => (
                            <div key={idx} className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/20 border border-slate-200 relative group">
                                <button onClick={() => handleDelete(eq._id)} className="absolute top-6 right-6 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="material-icons text-lg">close</span>
                                </button>
                                <div className="flex justify-between items-start mb-6 pr-6">
                                    <div className="h-14 w-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-300">
                                        <span className="material-icons text-xl text-rose-400">precision_manufacturing</span>
                                    </div>
                                    <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                        eq.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}>
                                        {eq.status}
                                    </span>
                                </div>
                                <h4 className="text-lg font-black text-slate-900">{eq.name}</h4>
                                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1 mb-6 italic">{eq.category} Node • {eq.tag}</p>
                                
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Next Calibration Due</p>
                                    <p className="text-sm font-black text-slate-900 uppercase">{eq.dateField}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Inventory Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl shadow-slate-900/50 overflow-hidden animate-fade-in">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">ADD NEW BIO-ASSET</h3>
                            <button onClick={() => setShowModal(false)} className="h-8 w-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-300">
                                <span className="material-icons text-sm">close</span>
                            </button>
                        </div>
                        <form onSubmit={handleAdd} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Asset Class</label>
                                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none">
                                        <option value="reagent">Chemical Reagent</option>
                                        <option value="consumable">Consumable Supply</option>
                                        <option value="equipment">Lab Equipment</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Asset ID / Serial</label>
                                    <input required placeholder="e.g. INV-231" value={formData.tag} onChange={e => setFormData({...formData, tag: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Official Resource Name</label>
                                <input required placeholder="e.g. Hematoxylin Solution" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Stock Vol / Quantifier</label>
                                    <input required placeholder="e.g. 4 Liters" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Category / Group</label>
                                    <input required placeholder="e.g. Staining Reagent" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">Current Status</label>
                                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none">
                                        <option value="Optimal">Optimal</option>
                                        <option value="Active">Active</option>
                                        <option value="Low Stock">Low Stock</option>
                                        <option value="Critical">Critical</option>
                                        <option value="Maintenance Required">Maintenance Required</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block ml-1">{formData.type === 'equipment' ? 'Calibration Date' : 'Expiry Date'}</label>
                                    <input type="date" required value={formData.dateField} onChange={e => setFormData({...formData, dateField: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:border-emerald-500 outline-none" />
                                </div>
                            </div>
                            
                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest text-slate-500 hover:bg-slate-100">Cancel</button>
                                <button type="submit" className="px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest text-white bg-emerald-500 hover:bg-emerald-600 shadow-xl shadow-emerald-500/30">Initialize Node</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default LabInventory;
