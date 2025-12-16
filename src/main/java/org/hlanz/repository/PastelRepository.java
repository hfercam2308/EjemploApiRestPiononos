package org.hlanz.repository;

import org.hlanz.database.DatabaseConnection;
import org.hlanz.entity.Pastel;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PastelRepository {
    private static PastelRepository instance;

    // Singleton
    private PastelRepository() {}

    public static PastelRepository getInstance() {
        if (instance == null) {
            instance = new PastelRepository();
        }
        return instance;
    }

    // GET - Obtener todos los pasteles
    public List<Pastel> obtenerTodos() {
        List<Pastel> pasteles = new ArrayList<>();
        String sql = "SELECT id, nombre, sabor, precio, porciones FROM pionono ORDER BY id";

        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql);
             ResultSet rs = pstmt.executeQuery()) {

            while (rs.next()) {
                Pastel pastel = new Pastel(
                        rs.getLong("id"),
                        rs.getString("nombre"),
                        rs.getString("sabor"),
                        rs.getDouble("precio"),
                        rs.getInt("porciones")
                );
                pasteles.add(pastel);
            }

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error al obtener los pasteles", e);
        }

        return pasteles;
    }

    // GET - Obtener un pastel por ID
    public Pastel obtenerPorId(Long id) {
        String sql = "SELECT id, nombre, sabor, precio, porciones FROM pionono WHERE id = ?";
        Pastel pastel = null;

        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setLong(1, id);

            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    pastel = new Pastel(
                            rs.getLong("id"),
                            rs.getString("nombre"),
                            rs.getString("sabor"),
                            rs.getDouble("precio"),
                            rs.getInt("porciones")
                    );
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error al obtener el pastel con id: " + id, e);
        }

        return pastel;
    }

    // POST - Crear un nuevo pastel
    public Pastel crear(Pastel pastel) {
        String sql = "INSERT INTO pionono (nombre, sabor, precio, porciones) VALUES (?, ?, ?, ?)";

        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            pstmt.setString(1, pastel.getNombre());
            pstmt.setString(2, pastel.getSabor());
            pstmt.setDouble(3, pastel.getPrecio());
            pstmt.setInt(4, pastel.getPorciones());

            int affectedRows = pstmt.executeUpdate();

            if (affectedRows > 0) {
                try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        pastel.setId(generatedKeys.getLong(1));
                    }
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error al crear el pastel", e);
        }

        return pastel;
    }

    // PUT - Actualizar un pastel existente
    public Pastel actualizar(Long id, Pastel pastel) {
        String sql = "UPDATE Pionono SET nombre = ?, sabor = ?, precio = ?, porciones = ? WHERE id = ?";

        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, pastel.getNombre());
            pstmt.setString(2, pastel.getSabor());
            pstmt.setDouble(3, pastel.getPrecio());
            pstmt.setInt(4, pastel.getPorciones());
            pstmt.setLong(5, id);

            int filasActualizadas = pstmt.executeUpdate();

            if (filasActualizadas > 0) {
                pastel.setId(id);
                return pastel;
            } else {
                return null; // No se encontró el pastel
            }

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error al actualizar el pastel con id: " + id, e);
        }
    }

    // DELETE - Eliminar un pastel
    public boolean eliminar(Long id) {
        String sql = "DELETE FROM pionono WHERE id = ?";

        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setLong(1, id);
            int filasEliminadas = pstmt.executeUpdate();

            return filasEliminadas > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error al eliminar el pastel con id: " + id, e);
        }
    }
}
