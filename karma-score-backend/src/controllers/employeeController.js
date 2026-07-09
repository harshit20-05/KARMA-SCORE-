const asyncHandler = require('../utils/asyncHandler');
const employeeService = require('../services/employeeService');

const createEmployee = asyncHandler(async (req, res) => {
    const newEmployee = await employeeService.createEmployee(req.body);
    res.status(201).json({ message: 'Employee created', employee: newEmployee });
});

const getAllEmployees = asyncHandler(async (req, res) => {
    const employees = await employeeService.getAllEmployees();
    res.status(200).json({ employees });
});

const getEmployeeById = asyncHandler(async (req, res) => {
    const employee = await employeeService.getEmployeeById(req.params.id);
    res.status(200).json({ employee });
});

const getMyProfile = asyncHandler(async (req, res) => {
    const employee = await employeeService.getEmployeeById(req.user.id);
    res.status(200).json({ employee });
});

const updateEmployee = asyncHandler(async (req, res) => {
    await employeeService.updateEmployee(req.params.id, req.body);
    res.status(200).json({ message: 'Employee updated' });
});

const deleteEmployee = asyncHandler(async (req, res) => {
    await employeeService.deleteEmployee(req.params.id);
    res.status(200).json({ message: 'Employee deleted' });
});

module.exports = { createEmployee, getAllEmployees, getEmployeeById, getMyProfile, updateEmployee, deleteEmployee };
