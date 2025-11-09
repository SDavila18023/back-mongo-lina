import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import Usuario from "../models/usuario.js";

dotenv.config();

// ✅ Registrar usuario
export const registerUser = async (req, res) => {
  try {
    const { email, password, rol } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email y contraseña son requeridos" });
    }

    const existingUser = await Usuario.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "El usuario ya existe" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new Usuario({
      email,
      password_hash: hashedPassword,
      rol,
      fecha_creacion: new Date(),
    });

    const savedUser = await newUser.save();

    res
      .status(201)
      .json({ message: "Usuario registrado con éxito", user: savedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Obtener todos los usuarios
export const fetchUsers = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Se requiere un token de autorización" });
  }

  try {
    const users = await Usuario.find(); // Ya no omitimos password_hash

    const usersTransformados = users.map((user) => ({
      id_usuario: user._id,
      email: user.email,
      password_hash: user.password_hash,
      rol: user.rol,
      fecha_creacion: user.fecha_creacion,
    }));

    res.json(usersTransformados);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// ✅ Iniciar sesión
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email y contraseña son requeridos" });
    }

    const user = await Usuario.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login exitoso", token, email: user.email, rol: user.rol });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Eliminar usuario
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Usuario.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
