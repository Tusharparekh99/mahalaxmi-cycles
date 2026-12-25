FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
# Use Google's GCS Maven Central mirror to avoid HTTP 429 rate limits on shared cloud builders
RUN mkdir -p /root/.m2 && printf '<settings xmlns="http://maven.apache.org/SETTINGS/1.2.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.2.0 https://maven.apache.org/xsd/settings-1.2.0.xsd">\n  <mirrors>\n    <mirror>\n      <id>google-maven-central</id>\n      <name>GCS Maven Central mirror</name>\n      <url>https://maven-central.storage-download.googleapis.com/maven2/</url>\n      <mirrorOf>central</mirrorOf>\n    </mirror>\n  </mirrors>\n</settings>\n' > /root/.m2/settings.xml
COPY pom.xml .
COPY src ./src
RUN mvn -q -B -Daether.connector.http.retryHandler.count=5 package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseSerialGC", "-Xms128m", "-Xmx280m", "-XX:MaxMetaspaceSize=128m", "-XX:TieredStopAtLevel=1", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
