import React, { useEffect, useState } from 'react'

const API_BASE = process.env.REACT_APP_API_URL;

const MedicineStock = () => {
    const [existingMedicine, setExistingMedicine] = useState('');
    const [medicineType, setMedicineType] = useState('');
    const [newMedicine, setNewMedicine] = useState('');
    const [expireDate, setExpireDate] = useState('');
    const [currentStock, setCurrentStock] = useState('');
    const [usedMedicine, setUsedMedicine] = useState('0');
    const [batchNo, setBatchNo] = useState('');
    const [newStockAdded, setNewStockAdded] = useState('');
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [medicineOptions, setMedicineOptions] = useState([]);
    const [medicineOptionsLoading, setMedicineOptionsLoading] = useState(false);

    const normalizeRows = (payload) => {
        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        if (Array.isArray(payload?.items)) return payload.items;
        if (Array.isArray(payload?.result)) return payload.result;
        if (Array.isArray(payload?.rows)) return payload.rows;
        if (payload && typeof payload === 'object') return [payload];
        return [];
    };

    const normalizeMedicineOptions = (payload) => {
        const items = normalizeRows(payload);
        return items
            .map((item) => {
                if (typeof item === 'string') {
                    const trimmed = item.trim();
                    return trimmed ? { value: trimmed, label: trimmed } : null;
                }

                const name =
                    item?.name ??
                    item?.Name ??
                    item?.medicine ??
                    item?.Medicine ??
                    item?.medicineName ??
                    item?.MedicineName ??
                    item?.existingMedicine ??
                    item?.ExistingMedicine ??
                    item?.newMedicine ??
                    item?.NewMedicine ??
                    '';

                const trimmed = String(name || '').trim();
                return trimmed ? { value: trimmed, label: trimmed } : null;
            })
            .filter(Boolean);
    };

    const loadRows = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/Medicine/getmedicinestock`);
            if (!response.ok) {
                setRows([]);
                return;
            }

            const data = await response.json();
            const rawRows = normalizeRows(data);
            const mappedRows = rawRows.map((item) => ({
                medicineType:
                    item.medicineType ??
                    item.MedicineType ??
                    item.type ??
                    item.Type ??
                    '-',
                medicine:
                    item.medicine ??
                    item.Medicine ??
                    item.existingMedicine ??
                    item.ExistingMedicine ??
                    item.newMedicine ??
                    item.NewMedicine ??
                    '-',
                expireDate: item.expireDate ?? item.ExpireDate ?? '-',
                currentStock: item.currentStock ?? item.CurrentStock ?? 0,
                balanceStock: item.balanceStock ?? item.BalanceStock ?? 0,
                availableStock: item.availableStock ?? item.AvailableStock ?? item.calculatedCurrentStock ?? item.CalculatedCurrentStock ?? 0,
                batchNo: item.batchNo ?? item.BatchNo ?? '-',
                newStockAdded: item.newStockAdded ?? item.NewStockAdded ?? 0,
                usedMedicine:
                    item.usedMedicine ??
                    item.UsedMedicine ??
                    item.used_medicine ??
                    item.medicineUsed ??
                    item.MedicineUsed ??
                    item.usedStock ??
                    item.UsedStock ??
                    0,
            }));
            setRows(mappedRows);
        } catch (error) {
            console.error('Get medicine API error:', error);
            setRows([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRows();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const loadMedicinesByType = async () => {
            if (!medicineType) {
                setMedicineOptions([]);
                setExistingMedicine('');
                return;
            }

            setMedicineOptionsLoading(true);
            setExistingMedicine('');

            try {
                const response = await fetch(
                    `${API_BASE}/Medicine/getmedicinebytype?type=${encodeURIComponent(medicineType)}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    setMedicineOptions([]);
                    return;
                }

                const data = await response.json();
                setMedicineOptions(normalizeMedicineOptions(data));
            } catch (error) {
                if (error?.name !== 'AbortError') {
                    console.error('Get medicine by type API error:', error);
                    setMedicineOptions([]);
                }
            } finally {
                setMedicineOptionsLoading(false);
            }
        };

        loadMedicinesByType();

        return () => controller.abort();
    }, [medicineType]);

    const handleUsedMedicineChange = (value) => {
        if (value === '') {
            setUsedMedicine('0');
            return;
        }

        if (!/^\d+$/.test(value)) {
            return;
        }

        setUsedMedicine(value);
    };

    const incrementUsedMedicine = () => {
        const currentValue = Number.parseInt(usedMedicine || '0', 10);
        setUsedMedicine(String(currentValue + 1));
    };

    const decrementUsedMedicine = () => {
        const currentValue = Number.parseInt(usedMedicine || '0', 10);
        setUsedMedicine(String(Math.max(0, currentValue - 1)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const normalizedExistingMedicine = existingMedicine.trim();
        const normalizedNewMedicine = newMedicine.trim();
        const normalizedMedicineType = medicineType.trim();
        const normalizedBatchNo = batchNo.trim();
        const parsedCurrentStock = Number.parseInt(currentStock, 10);
        const parsedUsedMedicine = Number.parseInt(usedMedicine || '0', 10);
        const parsedNewStockAdded = Number.parseInt(newStockAdded, 10);

        if (!normalizedExistingMedicine && !normalizedNewMedicine) {
            alert('Please select Existing Medicine or enter New Medicine.');
            return;
        }

        if (!expireDate) {
            alert('Please select Expire Date.');
            return;
        }

        if (!normalizedMedicineType) {
            alert('Please select Medicine Type.');
            return;
        }

        if (!normalizedBatchNo) {
            alert('Please enter Batch No.');
            return;
        }

        if (!Number.isFinite(parsedUsedMedicine) || parsedUsedMedicine < 0) {
            alert('Used Medicine must be a valid number greater than or equal to 0.');
            return;
        }

        if (normalizedNewMedicine) {
            if (!Number.isFinite(parsedCurrentStock) || parsedCurrentStock < 0) {
                alert('Current Stock must be a valid number greater than or equal to 0.');
                return;
            }
        }

        if (normalizedExistingMedicine) {
            if (!Number.isFinite(parsedNewStockAdded) || parsedNewStockAdded < 0) {
                alert('New Stock Added must be a valid number greater than or equal to 0.');
                return;
            }
        }

        const payload = {
            existingMedicine: normalizedExistingMedicine,
            newMedicine: normalizedNewMedicine,
            medicineType: normalizedMedicineType,
            type: normalizedMedicineType,
            Type: normalizedMedicineType,
            expireDate,
            currentStock: Number.isFinite(parsedCurrentStock) ? parsedCurrentStock : 0,
            usedMedicine: parsedUsedMedicine,
            UsedMedicine: parsedUsedMedicine,
            used_medicine: parsedUsedMedicine,
            medicineUsed: parsedUsedMedicine,
            MedicineUsed: parsedUsedMedicine,
            usedStock: parsedUsedMedicine,
            UsedStock: parsedUsedMedicine,
            batchNo: normalizedBatchNo,
            newStockAdded: Number.isFinite(parsedNewStockAdded) ? parsedNewStockAdded : 0,
        };

        try {
            const response = await fetch(`${API_BASE}/Medicine/addmedicinestock`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const raw = await response.text();
            const message = String(raw ?? '').trim().replace(/^"|"$/g, '');

            if (!response.ok) {
                alert(message || `Save failed with status ${response.status}`);
                return;
            }

            alert(message || 'Medicine stock saved successfully.');
            setExistingMedicine('');
            setMedicineType('');
            setNewMedicine('');
            setExpireDate('');
            setCurrentStock('');
            setUsedMedicine('0');
            setBatchNo('');
            setNewStockAdded('');
            await loadRows();
        } catch (error) {
            console.error('Save medicine stock API error:', error);
            alert('Unable to save medicine stock right now.');
        }
    };

    return (
        <div className="medicine-page">
            <div className="medicine-shell">
                <div className="medicine-hero">
                    <div className="hero-mark" aria-hidden="true">
                        <span className="hero-plus" />
                    </div>
                    <div className="hero-text">
                        <div className="hero-title">Medicine Stock</div>
                        <div className="hero-subtitle">Track inventory, usage, and replenishment updates</div>
                    </div>
                </div>

                <div className='form-header'>
                    <h2>Inventory Intake</h2>
                </div>

                <div className="form-body">
                    <form className="custom-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Medicine Type</label>
                            <select
                                value={medicineType}
                                onChange={(e) => setMedicineType(e.target.value)}
                            >
                                <option value="">Select Medicine Type</option>
                                <option value="medicine">Medicine</option>
                                <option value="injection">Injection</option>
                                <option value="ointment">Ointment</option>
                                <option value="eyedrop & eardrop">Eyedrop & Eardrop</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Existing Medicine</label>
                            <select
                                value={existingMedicine}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setExistingMedicine(value);
                                    if (value) {
                                        setNewMedicine('');
                                    }
                                }}
                                disabled={!!newMedicine.trim()}
                                className={newMedicine.trim() ? 'stock-input-disabled' : undefined}
                            >
                                <option value="">
                                    {medicineOptionsLoading ? 'Loading medicines...' : 'Select Existing Medicine'}
                                </option>
                                {medicineOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Add New</label>
                            <input
                                type="text"
                                placeholder="Enter New Medicine"
                                value={newMedicine}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setNewMedicine(value);
                                    if (value.trim()) {
                                        setExistingMedicine('');
                                    }
                                }}
                                disabled={!!existingMedicine}
                                className={existingMedicine ? 'stock-input-disabled' : undefined}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Expire Date</label>
                            <input
                                type="date"
                                value={expireDate}
                                onChange={(e) => setExpireDate(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label>Current Stock</label>
                            <input
                                type="number"
                                min="0"
                                placeholder="Enter Current Stock"
                                value={currentStock}
                                onChange={(e) => setCurrentStock(e.target.value)}
                                disabled={!!existingMedicine}
                                className={existingMedicine ? 'stock-input-disabled' : undefined}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Batch No.</label>
                            <input
                                type="text"
                                placeholder="Enter Batch No."
                                value={batchNo}
                                onChange={(e) => setBatchNo(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label>New Stock Added</label>
                            <input
                                type="number"
                                min="0"
                                placeholder="Enter New Stock Added"
                                value={newStockAdded}
                                onChange={(e) => setNewStockAdded(e.target.value)}
                                disabled={!!newMedicine.trim()}
                                className={newMedicine.trim() ? 'stock-input-disabled' : undefined}
                            />
                        </div>
                    </div>
                    
                    <div className="used-card-row">
                        <div className="used-medicine-card">
                            <div className="used-card-top">Used Medicine</div>
                            <div className="used-card-body">
                                <div className="used-stepper">
                                    <button type="button" className="used-step-btn" onClick={decrementUsedMedicine}>-</button>
                                    <input
                                        type="text"
                                        className="used-step-input"
                                        value={usedMedicine}
                                        onChange={(e) => handleUsedMedicineChange(e.target.value)}
                                        inputMode="numeric"
                                        aria-label="Used Medicine Quantity"
                                    />
                                    <button type="button" className="used-step-btn" onClick={incrementUsedMedicine}>+</button>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className="form-actions">
                        <button type="submit" className="btn-submit">Save</button>
                    </div>
                </form>

                <div className="table-wrapper medicine-table">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Medicine</th>
                                <th>Batch No.</th>
                                <th>Expire Date</th>
                                <th>Available Stock</th>
                                <th>New Stock Added</th>
                                <th>Used Medicine</th>
                                
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan={7}>
                                        Loading data...
                                    </td>
                                </tr>
                            )}
                            {!loading && rows.length === 0 && (
                                <tr>
                                    <td colSpan={7}>
                                        No data available.
                                    </td>
                                </tr>
                            )}
                            {rows.map((item, index) => (
                                <tr key={`${item.batchNo}-${index}`}>
                                    <td>{item.medicineType}</td>
                                    <td>{item.medicine}</td>
                                    <td>{item.batchNo}</td>
                                    <td>{item.expireDate}</td>
                                   <td>{item.availableStock}</td>
                                   <td>{item.newStockAdded}</td>                               
                                    <td>{item.usedMedicine}</td>
                                    
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                </div>
            </div>
        </div>
    )
}

export default MedicineStock
