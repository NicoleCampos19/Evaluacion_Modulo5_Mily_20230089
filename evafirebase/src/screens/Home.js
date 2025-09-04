import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, database } from '../config/firebase';

export default function Home({ navigation }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  // Recargar datos cuando la pantalla obtiene foco
  useEffect(() => {
    const unsubscribe = navigation?.addListener('focus', () => {
      loadUserData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        setUser(currentUser);
        
        // Obtener datos adicionales de Firestore
        const userDoc = await getDoc(doc(database, 'usuarios', currentUser.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => {
            console.log('❌ Cancelar cerrar sesión');
          }
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('🔄 Cerrando sesión...');
              await signOut(auth);
              console.log('✅ Sesión cerrada exitosamente');
            } catch (error) {
              console.log('❌ Error al cerrar sesión:', error);
              Alert.alert('Error', 'No se pudo cerrar sesión: ' + error.message);
            }
          },
        },
      ],
      { 
        cancelable: true,
        onDismiss: () => {
          console.log('ℹ️ Alert cerrado sin selección');
        }
      }
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando información...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Holi, bienvenido 🎀</Text>
          
          {user && userData && (
            <View style={styles.userCard}>
              <Text style={styles.welcomeText}>
                Hola, {userData.name || user.displayName || 'Usuario'}
              </Text>
              
              <View style={styles.userInfoContainer}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Email:</Text>
                  <Text style={styles.infoValue}>{userData.email || user.email}</Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Edad:</Text>
                  <Text style={styles.infoValue}>{userData.edad || 'No especificada'} años</Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Especialidad:</Text>
                  <Text style={styles.infoValue}>{userData.especialidad || 'No especificada'}</Text>
                </View>
              </View>

              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={styles.editButtonText}>Editar Mi Información</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
              <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFF5', // rosadito claro de fondo
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFEFF5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#B55C8A', // rosado oscuro
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#B84E7C', // rosado fuerte
  },
  userCard: {
    backgroundColor: '#FFF0F6', // tarjeta rosadita clara
    padding: 25,
    borderRadius: 20,
    marginBottom: 30,
    alignItems: 'center',
    shadowColor: '#B84E7C',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    width: '100%',
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    color: '#B84E7C',
    textAlign: 'center',
  },
  userInfoContainer: {
    width: '100%',
    marginBottom: 20,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FFD6E7', // línea separadora suave rosadita
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#A64D79',
  },
  infoValue: {
    fontSize: 16,
    color: '#5A2A3D',
    flex: 1,
    textAlign: 'right',
  },
  editButton: {
    backgroundColor: '#FF80AB', // botón rosado vibrante
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 10,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  logoutButton: {
    backgroundColor: '#F06292', // rosado medio para el logout
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
