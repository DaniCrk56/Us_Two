
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Cuando tengamos la fotografía, la colocaremos aquí.
const fotoNosotros = require('../../assets/images/nosotros.jpeg');

const secciones = [
  { nombre: 'Inicio', icono: '⌂' },
  { nombre: 'Recuerdos', icono: '▧' },
  { nombre: 'Cartas', icono: '♡' },
  { nombre: 'Preguntas', icono: '?' },
  { nombre: 'Planes', icono: '▦' },
  { nombre: 'Salir', icono: '↗' },
];

export default function HomeScreen({ perfil, onLogout }) {
  const [seccion, setSeccion] = useState('Inicio');
  const contenidoOpacity = useRef(new Animated.Value(1)).current;
  const contenidoPosition = useRef(new Animated.Value(0)).current;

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
                  {fotoNosotros ? (
                    <Image
                      source={fotoNosotros}
                      style={styles.photo}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.placeholderContent}>
                      <Text style={styles.placeholderHeart}>♡</Text>
                      <Text style={styles.placeholderText}>
                        Nuestra fotografía
                      </Text>
                    </View>
                  )}

                  <LinearGradient
                    colors={[
                      'transparent',
                      'rgba(52, 20, 34, 0.75)',
                    ]}
                    style={styles.photoOverlay}
                  >
                    <Text style={styles.photoLabel}>
                      UN POQUITO DE NOSOTROS
                    </Text>

                    <Text style={styles.photoTitle}>
                      Dani & Eve
                    </Text>
                  </LinearGradient>
                </LinearGradient>
              </View>
            </View>
          ) : (
            <View style={styles.comingSoon}>
              <Text style={styles.comingHeart}>♡</Text>

              <Text style={styles.comingTitle}>
                {seccion}
              </Text>

              <Text style={styles.comingText}>
                Este rinconcito de nuestra historia está tomando forma.
              </Text>

              <Pressable onPress={() => setSeccion('Inicio')}>
                <Text style={styles.backHome}>
                  Volver a Inicio
                </Text>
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

  placeholderContent: {
    alignItems: 'center',
  },

  placeholderHeart: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 75,
    fontFamily: 'Georgia',
  },

  placeholderText: {
    color: '#FFF5F1',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 16,
    marginTop: 8,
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
});
