let complaints = [
    { id: 1, title: "Complaint 1", description: "complaint 1", status: "pending" },
    { id: 2, title: "Complaint 2", description: "complaint 2", status: "resolved" },
    { id: 3, title: "Complaint 3", description: "complaint 3", status: "pending" },
    { id: 4, title: "Complaint 4", description: "complaint 4", status: "resolved" }
]
export const getComplaints = (req, res) => {
    res.json(complaints);
}

export const getComplaintsbyId = (req, res) => {
    const id = req.params.id;
    const complaint = complaints.find(c => c.id == id);
    if (!complaint) {
        return res.status(404).send("Complaint not found");
    }
    res.json(complaint);
}

export const createComplaint = (req, res) => {
    const { title, description } = req.body;
    const newComplaint = {
        id: complaints.length + 1,
        title,
        description,
        status: "pending"
    };
    complaints.push(newComplaint);
    // res.send("complaint created successfully");
    res.status(201).json(newComplaint);
    //res.json(newComplaint);
}

export const updateComplaint = (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    if (!status || !['pending', 'resolved', 'rejected'].includes(status)) {
        return res.status(400).send("Invalid status");
    }

    const complaintIndex = complaints.findIndex(c => c.id == id);
    if (complaintIndex === -1) {
        return res.status(404).send("Complaint not found");
    }

    complaints[complaintIndex] = { ...complaints[complaintIndex], status };
    res.send("complaint updated successfully");
}

export const deleteComplaint = (req, res) => {
    complaints = complaints.filter(c => c.id != req.params.id);
    res.send("complaint deleted successfully");
}