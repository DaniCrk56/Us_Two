import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  Animated,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';

const fotoNosotros = require('../../assets/images/nosotros.jpeg');

const secciones = [
  { nombre: 'Inicio', icono: '⌂' },
  { nombre: 'Recuerdos', icono: '▧' },
  { nombre: 'Cartas', icono: '♡' },
  { nombre: 'Preguntas', icono: '?' },
  { nombre: 'Planes', icono: '▦' },
  { nombre: 'Salir', icono: '↗' },
];

export default function HomeScreen({ perfil, accessToken, apiUrl, onLogout }) {
  const [seccion, setSeccion] = useState('Inicio');

  const [recuerdos, setRecuerdos] = useState([]);
  const [cargando, setCargando] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [fotoSeleccionada, setFotoSeleccionada] = useState(null);
  const [textoRecuerdo, setTextoRecuerdo] = useState('');
  const [guardando, setGuardando] = useState(false);

  
  const imagenesTemporales = useRef([]);
  const contenidoOpacity = useRef(new Animated.Value(1)).current;
  const contenidoPosition = useRef(new Animated.Value(0)).current;

  useEffect(() => {
  return () => {
    imagenesTemporales.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
  };
}, []);

  useEffect(() => {
    contenidoOpacity.setValue(0);
    contenidoPosition.setValue(10);

    Animated.parallel([
      Animated.timing(contenidoOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(contenidoPosition, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [seccion]);

  const cambiarSeccion = (nombre) => {
    if (nombre === 'Salir') {
      onLogout?.();
      return;
    }

    if (nombre !== seccion) {
      setSeccion(nombre);
    }
  };

  const cargarRecuerdos = async () => {
    try {
      setCargando(true);
 
const cargarRecuerdos = async () => {
  try {
    setCargando(true);

      const respuesta = await fetch(`${apiUrl}/recuerdos/`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    const respuesta = await fetch(`${apiUrl}/recuerdos/`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

      const datos = await respuesta.json();
    const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          typeof datos.detail === 'string'
            ? datos.detail
            : 'No pudimos cargar los recuerdos.'
        );
      }
    if (!respuesta.ok) {
      throw new Error(
        typeof datos.detail === 'string'
          ? datos.detail
          : 'No pudimos cargar los recuerdos.'
      );
    }

      setRecuerdos(datos);
    } catch (error) {
      Alert.alert('Ups ♥', error.message || 'No pudimos conectar con el servidor.');
    } finally {
      setCargando(false);
    let listaRecuerdos = datos;

    if (Platform.OS === 'web') {
      const nuevasUrls = [];

      listaRecuerdos = await Promise.all(
        datos.map(async (recuerdo) => {
          try {
            const respuestaImagen = await fetch(
              `${apiUrl}${recuerdo.imagen_url}`,
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );

            if (!respuestaImagen.ok) {
              throw new Error(`Error ${respuestaImagen.status}`);
            }

            const archivo = await respuestaImagen.blob();
            const imagenLocal = URL.createObjectURL(archivo);

            nuevasUrls.push(imagenLocal);

            return {
              ...recuerdo,
              imagenLocal,
            };
          } catch (error) {
            console.error(
              'Error cargando imagen:',
              recuerdo.id,
              error
            );

            return {
              ...recuerdo,
              imagenLocal: null,
            };
          }
        })
      );

      imagenesTemporales.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      imagenesTemporales.current = nuevasUrls;
    }
  };

    setRecuerdos(listaRecuerdos);

  } catch (error) {
    Alert.alert(
      'Ups ♥',
      error.message || 'No pudimos cargar los recuerdos.'
    );
  } finally {
    setCargando(false);
  }
};

  useEffect(() => {
    if (seccion === 'Recuerdos') {
      cargarRecuerdos();
    }
  }, [seccion]);

  const seleccionarFoto = async () => {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permiso.granted) {
        Alert.alert(
          'Permiso necesario',
          'Necesitamos acceso a tu galería para elegir una fotografía.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [16, 9],
  quality: 0.8,
  });
      if (!resultado.canceled && resultado.assets.length > 0) {
        setFotoSeleccionada(resultado.assets[0]);
      }
    } catch (error) {
      Alert.alert('Ups ♥', 'No pudimos abrir tu galería.');
    }
  };


const guardarRecuerdo = async () => {
  if (!fotoSeleccionada) {
    Alert.alert('Falta una fotografía', 'Selecciona una imagen para tu recuerdo.');
    return;
  }

  if (!textoRecuerdo.trim()) {
    Alert.alert('Falta un texto', 'Escribe algo sobre este recuerdo.');
    return;
  }

  try {
    setGuardando(true);

    const formulario = new FormData();

    formulario.append('texto', textoRecuerdo.trim());

    if (Platform.OS === 'web') {
      const respuestaFoto = await fetch(fotoSeleccionada.uri);
      const archivo = await respuestaFoto.blob();

      formulario.append(
        'imagen',
        archivo,
        fotoSeleccionada.fileName || `recuerdo-${Date.now()}.jpg`
      );
    } else {
      formulario.append('imagen', {
        uri: fotoSeleccionada.uri,
        name: fotoSeleccionada.fileName || `recuerdo-${Date.now()}.jpg`,
        type: fotoSeleccionada.mimeType || 'image/jpeg',
      });
    }

    const respuesta = await fetch(`${apiUrl}/recuerdos/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formulario,
    });

    const datos = await respuesta.json();

    console.log('RESPUESTA DEL SERVIDOR:', datos);

    if (!respuesta.ok) {
      throw new Error(
        typeof datos.detail === 'string'
          ? datos.detail
          : JSON.stringify(datos.detail)
      );
    }

    setTextoRecuerdo('');
    setFotoSeleccionada(null);
    setModalVisible(false);

    await cargarRecuerdos();

    Alert.alert('Un recuerdo más ♥', 'Se guardó en nuestra historia.');

  } catch (error) {
    console.error('ERROR GUARDANDO RECUERDO:', error);

    Alert.alert(
      'No se pudo guardar',
      error.message || 'Inténtalo nuevamente.'
    );
  } finally {
    setGuardando(false);
  }
};

  const cerrarModal = () => {
    if (guardando) return;

    setModalVisible(false);
    setFotoSeleccionada(null);
    setTextoRecuerdo('');
  };

  const renderInicio = () => (
    <View style={styles.homeContent}>
      <Text style={styles.eyebrow}>NUESTRO ESPACIO</Text>

      <Text style={styles.intro}>
        Un pequeño lugar para todo lo bonito que compartimos.
      </Text>

      <View style={styles.photoCard}>
        <LinearGradient
          colors={['#DDB9B6', '#B98289', '#86505F']}
          style={styles.photoPlaceholder}
        >
          <Image
            source={fotoNosotros}
            style={styles.photo}
            resizeMode="cover"
          />

          <LinearGradient
            colors={['transparent', 'rgba(52, 20, 34, 0.75)']}
            style={styles.photoOverlay}
          >
            <Text style={styles.photoLabel}>UN POQUITO DE NOSOTROS</Text>
            <Text style={styles.photoTitle}>Dani & Eve</Text>
          </LinearGradient>
        </LinearGradient>
      </View>
    </View>
  );

  const renderRecuerdos = () => (
    <View style={styles.memoriesContent}>
      <Text style={styles.eyebrow}>NUESTRA HISTORIA</Text>

      <Text style={styles.memoriesTitle}>Pequeños momentos,</Text>
      <Text style={styles.memoriesSubtitle}>para recordar siempre.</Text>

      <Pressable
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [
          styles.createButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={styles.createButtonPlus}>＋</Text>
        <Text style={styles.createButtonText}>Crear nuevo recuerdo</Text>
      </Pressable>

      {cargando ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#642C3A" />
          <Text style={styles.loadingText}>Buscando nuestros recuerdos...</Text>
        </View>
      ) : recuerdos.length === 0 ? (
        <View style={styles.emptyMemories}>
          <Text style={styles.emptyHeart}>♡</Text>
          <Text style={styles.emptyTitle}>Aquí comienza nuestra historia.</Text>
          <Text style={styles.emptyText}>
            Guarda ese momento que no quieres olvidar.
          </Text>
        </View>
      ) : (
        <View style={styles.memoriesList}>
          {recuerdos.map((recuerdo) => (
            <View key={recuerdo.id} style={styles.memoryCard}>
 
const renderRecuerdos = () => (
  <View style={styles.memoriesContent}>
    <Text style={styles.eyebrow}>NUESTRA HISTORIA</Text>

    <Text style={styles.memoriesTitle}>Pequeños momentos,</Text>
    <Text style={styles.memoriesSubtitle}>para recordar siempre.</Text>

    <Pressable
      onPress={() => setModalVisible(true)}
      style={({ pressed }) => [
        styles.createButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.createButtonPlus}>＋</Text>
      <Text style={styles.createButtonText}>Crear nuevo recuerdo</Text>
    </Pressable>

    {cargando ? (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#642C3A" />
        <Text style={styles.loadingText}>
          Buscando nuestros recuerdos...
        </Text>
      </View>
    ) : recuerdos.length === 0 ? (
      <View style={styles.emptyMemories}>
        <Text style={styles.emptyHeart}>♡</Text>
        <Text style={styles.emptyTitle}>
          Aquí comienza nuestra historia.
        </Text>
        <Text style={styles.emptyText}>
          Guarda ese momento que no quieres olvidar.
        </Text>
      </View>
    ) : (
      <View style={styles.memoriesList}>
        {recuerdos.map((recuerdo) => (
          <View key={recuerdo.id} style={styles.memoryCard}>
            {Platform.OS === 'web' ? (
              recuerdo.imagenLocal ? (
                <Image
                  source={{ uri: recuerdo.imagenLocal }}
                  style={styles.memoryImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.memoryImage} />
              )
            ) : (
              <Image
                source={{
                  uri: `${apiUrl}${recuerdo.imagen_url}`,
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                  },
                }}
                style={styles.memoryImage}
                resizeMode="cover"
              />
            )}

              <View style={styles.memoryInfo}>
                <Text style={styles.memoryText}>{recuerdo.texto}</Text>
            <View style={styles.memoryInfo}>
              <Text style={styles.memoryText}>
                {recuerdo.texto}
              </Text>

                <View style={styles.memoryFooter}>
                  <Text style={styles.memoryAuthor}>
                    Por {recuerdo.usuario}
                  </Text>
              <View style={styles.memoryFooter}>
                <Text style={styles.memoryAuthor}>
                  Por {recuerdo.usuario}
                </Text>

                  <Text style={styles.memoryDate}>
                    {new Date(recuerdo.fecha_creacion).toLocaleDateString('es-CO')}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
          </View>
        ))}
      </View>
    )}
  </View>
);


  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFF9F6', '#F8EAE7', '#F1DDDC']}
        style={styles.background}
      />

      <View style={styles.decorCircle} />
      <View style={styles.decorCircleSmall} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>UsTwo.</Text>

          <View style={styles.profileCircle}>
            <Text style={styles.profileLetter}>
              {perfil?.inicial || '♥'}
            </Text>
          </View>
        </View>

        <Animated.View
          style={{
            flex: 1,
            opacity: contenidoOpacity,
            transform: [{ translateY: contenidoPosition }],
          }}
        >
          {seccion === 'Inicio' ? (
            renderInicio()
          ) : seccion === 'Recuerdos' ? (
            renderRecuerdos()
          ) : (
            <View style={styles.comingSoon}>
              <Text style={styles.comingHeart}>♡</Text>

              <Text style={styles.comingTitle}>{seccion}</Text>

              <Text style={styles.comingText}>
                Este rinconcito de nuestra historia está tomando forma.
              </Text>

              <Pressable onPress={() => setSeccion('Inicio')}>
                <Text style={styles.backHome}>Volver a Inicio</Text>
              </Pressable>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={styles.bottomBar}>
        {secciones.map((item) => {
          const activo = seccion === item.nombre;
          const esSalir = item.nombre === 'Salir';

          return (
            <Pressable
              key={item.nombre}
              onPress={() => cambiarSeccion(item.nombre)}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.navPressed,
              ]}
            >
              <View
                style={[
                  styles.navIconContainer,
                  activo && styles.navActive,
                  esSalir && styles.navExit,
                ]}
              >
                <Text
                  style={[
                    styles.navIcon,
                    activo && styles.navIconActive,
                    esSalir && styles.navExitIcon,
                  ]}
                >
                  {item.icono}
                </Text>
              </View>

              <Text
                style={[
                  styles.navLabel,
                  activo && styles.navLabelActive,
                  esSalir && styles.navExitLabel,
                ]}
                numberOfLines={1}
              >
                {item.nombre}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackground}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
          <ScrollView style={styles.modalCard}
  contentContainerStyle={styles.modalCardContent}
  showsVerticalScrollIndicator={false}
  keyboardShouldPersistTaps="handled"
>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>UN MOMENTO NUESTRO</Text>
                <Text style={styles.modalTitle}>Guardar recuerdo</Text>
              </View>

              <Pressable
                onPress={cerrarModal}
                disabled={guardando}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={seleccionarFoto}
              disabled={guardando}
              style={styles.photoSelector}
            >
              {fotoSeleccionada ? (
                <Image
                  source={{ uri: fotoSeleccionada.uri }}
                  style={styles.selectedPhoto}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.photoSelectorEmpty}>
                  <Text style={styles.selectorIcon}>＋</Text>
                  <Text style={styles.selectorTitle}>Elegir fotografía</Text>
                  <Text style={styles.selectorSubtitle}>
                    Selecciona un momento de tu galería
                  </Text>
                </View>
              )}
            </Pressable>

            <Text style={styles.inputLabel}>¿Qué queremos recordar?</Text>

            <TextInput
              style={styles.memoryInput}
              placeholder="Escribe algo bonito sobre este momento..."
              placeholderTextColor="#B39A94"
              multiline
              maxLength={500}
              value={textoRecuerdo}
              onChangeText={setTextoRecuerdo}
              editable={!guardando}
              textAlignVertical="top"
            />

            <Text style={styles.characterCount}>
              {textoRecuerdo.length}/500
            </Text>

            <Pressable
              onPress={guardarRecuerdo}
              disabled={guardando}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.buttonPressed,
                guardando && styles.saveButtonDisabled,
              ]}
            >
              {guardando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Guardar en nuestra historia ♥</Text>
              )}
            </Pressable>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9F6',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
  },

  decorCircle: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(215, 166, 166, 0.12)',
    top: 180,
    right: -150,
  },

  decorCircleSmall: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    top: 390,
    left: -100,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 18,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 75,
  },

  logo: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 32,
  },

  profileCircle: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: '#F2D9D7',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileLetter: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 22,
  },

  homeContent: {
    flex: 1,
  },

  eyebrow: {
    color: '#A66B77',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 13,
  },

  intro: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 22,
    lineHeight: 32,
    maxWidth: 310,
    marginBottom: 30,
  },

  photoCard: {
    width: '100%',
    height: 370,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#642C3A',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },

  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 24,
  },

  photoLabel: {
    color: '#F7D9D9',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },

  photoTitle: {
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontSize: 30,
    marginTop: 8,
  },

  memoriesContent: {
    flex: 1,
    paddingBottom: 20,
  },

  memoriesTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 29,
  },

  memoriesSubtitle: {
    color: '#A66B77',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 23,
    marginTop: 2,
    marginBottom: 25,
  },

  createButton: {
    height: 54,
    borderRadius: 13,
    backgroundColor: '#642C3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginBottom: 27,
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 9,
    elevation: 4,
  },

  createButtonPlus: {
    color: '#F4D9D8',
    fontSize: 23,
    marginTop: -2,
  },

  createButtonText: {
    color: '#FFF9F6',
    fontSize: 13,
    fontWeight: '600',
  },

  buttonPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.85,
  },

  loading: {
    paddingVertical: 45,
    alignItems: 'center',
    gap: 12,
  },

  loadingText: {
    color: '#98747A',
    fontSize: 12,
  },

  emptyMemories: {
    alignItems: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
  },

  emptyHeart: {
    color: '#B65E77',
    fontFamily: 'Georgia',
    fontSize: 55,
  },

  emptyTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 19,
    textAlign: 'center',
    marginTop: 10,
  },

  emptyText: {
    color: '#98747A',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  memoriesList: {
    gap: 22,
  },

  memoryCard: {
    backgroundColor: '#FFF9F6',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEDDD8',
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  memoryImage: {
  width: '100%',
  aspectRatio: 16 / 9,
  backgroundColor: '#EAD9D6',
},

  memoryInfo: {
    padding: 17,
  },

  memoryText: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 17,
    lineHeight: 25,
  },

  memoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F0E0DB',
  },

  memoryAuthor: {
    color: '#A66B77',
    fontSize: 10,
    fontWeight: '600',
  },

  memoryDate: {
    color: '#A98F88',
    fontSize: 10,
  },

  comingSoon: {
    flex: 1,
    minHeight: 350,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  comingHeart: {
    color: '#B65E77',
    fontSize: 48,
  },

  comingTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 30,
    marginTop: 12,
  },

  comingText: {
    color: '#9A7778',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },

  backHome: {
    color: '#A64E67',
    fontWeight: '700',
    marginTop: 22,
  },

  bottomBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 249, 246, 0.97)',
    borderTopWidth: 1,
    borderColor: '#F0DAD8',
    paddingTop: 10,
    paddingBottom: 9,
    paddingHorizontal: 3,
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    minWidth: 0,
  },

  navPressed: {
    opacity: 0.65,
    transform: [{ scale: 0.94 }],
  },

  navIconContainer: {
    width: 43,
    height: 31,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },

  navActive: {
    backgroundColor: '#642C3A',
  },

  navExit: {
    backgroundColor: '#F2E3DF',
    borderWidth: 1,
    borderColor: '#E8D0CB',
  },

  navIcon: {
    color: '#8D5261',
    fontSize: 21,
  },

  navIconActive: {
    color: '#FFFFFF',
  },

  navExitIcon: {
    color: '#642C3A',
  },

  navLabel: {
    color: '#98747A',
    fontSize: 8,
    fontWeight: '500',
  },

  navLabelActive: {
    color: '#642C3A',
    fontWeight: '700',
  },

  navExitLabel: {
    color: '#642C3A',
    fontWeight: '700',
  },

  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(48, 24, 32, 0.48)',
    justifyContent: 'center',
    padding: 20,
  },

  modalCard: {
    backgroundColor: '#FFF9F6',
    borderRadius: 22,
    padding: 21,
    maxHeight: '90%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalEyebrow: {
    color: '#A66B77',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },

  modalTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 25,
    marginTop: 5,
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: '#F1E1DC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeButtonText: {
    color: '#642C3A',
    fontSize: 25,
    lineHeight: 29,
  },

  photoSelector: {
    height: 210,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#F0E1DB',
    borderWidth: 1,
    borderColor: '#E7D2CB',
    borderStyle: 'dashed',
    marginBottom: 21,
  },
photoSelector: {
  width: '100%',
  aspectRatio: 16 / 25,
  borderRadius: 15,
  overflow: 'hidden',
  backgroundColor: '#F0E1DB',
  borderWidth: 1,
  borderColor: '#E7D2CB',
  borderStyle: 'dashed',
  marginBottom: 21,
},

  photoSelectorEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectorIcon: {
    color: '#A65D67',
    fontSize: 35,
  },

  selectorTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 18,
    marginTop: 5,
  },

  selectorSubtitle: {
    color: '#A1847D',
    fontSize: 10,
    marginTop: 6,
  },

  selectedPhoto: {
    width: '100%',
    height: '100%',
  },

  inputLabel: {
    color: '#642C3A',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 9,
  },

  memoryInput: {
    minHeight: 95,
    maxHeight: 130,
    backgroundColor: '#F8EFEB',
    borderRadius: 12,
    padding: 13,
    color: '#642C3A',
    fontSize: 13,
    lineHeight: 20,
    borderWidth: 1,
    borderColor: '#EBDAD4',
  },

  characterCount: {
    textAlign: 'right',
    color: '#A98F88',
    fontSize: 10,
    marginTop: 6,
  },

  saveButton: {
    height: 53,
    backgroundColor: '#642C3A',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 17,
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
