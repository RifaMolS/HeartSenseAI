import React, { useState } from 'react';

function PredictionForm() {
    const [formData, setFormData] = useState({
        age: '',
        sex: '1',
        cp: '0',
        trestbps: '',
        chol: '',
        fbs: '0',
        restecg: '0',
        thalach: '',
        exang: '0',
        oldpeak: '',
        slope: '0',
        ca: '0',
        thal: '0'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Prediction Data:", formData);
        alert("Prediction feature to be connected to backend!");
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Heart Disease Prediction Form</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Age */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                    <input type="number" name="age" value={formData.age} onChange={handleChange} required className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. 45" />
                </div>

                {/* Sex */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sex</label>
                    <select name="sex" value={formData.sex} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="1">Male</option>
                        <option value="0">Female</option>
                    </select>
                </div>

                {/* CP (Chest Pain Type) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chest Pain Type</label>
                    <select name="cp" value={formData.cp} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="0">Typical Angina</option>
                        <option value="1">Atypical Angina</option>
                        <option value="2">Non-anginal Pain</option>
                        <option value="3">Asymptomatic</option>
                    </select>
                </div>

                {/* Trestbps (Resting Blood Pressure) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resting Blood Pressure (mm Hg)</label>
                    <input type="number" name="trestbps" value={formData.trestbps} onChange={handleChange} required className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. 120" />
                </div>

                {/* Chol (Cholesterol) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Serum Cholesterol (mg/dl)</label>
                    <input type="number" name="chol" value={formData.chol} onChange={handleChange} required className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. 200" />
                </div>

                {/* FBS (Fasting Blood Sugar) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fasting Blood Sugar &gt; 120 mg/dl</label>
                    <select name="fbs" value={formData.fbs} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="0">False</option>
                        <option value="1">True</option>
                    </select>
                </div>

                {/* RestECG */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resting Electrocardiographic Results</label>
                    <select name="restecg" value={formData.restecg} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="0">Normal</option>
                        <option value="1">ST-T Wave Abnormality</option>
                        <option value="2">Left Ventricular Hypertrophy</option>
                    </select>
                </div>

                {/* Thalach (Max Heart Rate) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Maximum Heart Rate Achieved</label>
                    <input type="number" name="thalach" value={formData.thalach} onChange={handleChange} required className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. 150" />
                </div>

                {/* Exang (Exercise Induced Angina) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Exercise Induced Angina</label>
                    <select name="exang" value={formData.exang} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="0">No</option>
                        <option value="1">Yes</option>
                    </select>
                </div>

                {/* Oldpeak */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ST Depression (Oldpeak)</label>
                    <input type="number" step="0.1" name="oldpeak" value={formData.oldpeak} onChange={handleChange} required className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. 1.0" />
                </div>

                <div className="col-span-1 md:col-span-2 mt-4">
                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-300 shadow-md">
                        Analyze Risk
                    </button>
                </div>

            </form>
        </div>
    )
}

export default PredictionForm;
