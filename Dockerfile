
FROM maven:3.9-eclipse-temurin-25 AS build

ARG SERVICE

WORKDIR /app

COPY . .

RUN test -n "${SERVICE}" && \
    mvn -f "${SERVICE}/pom.xml" clean package -DskipTests

FROM eclipse-temurin:25-jre

ARG SERVICE

WORKDIR /app

COPY --from=build /app/${SERVICE}/target/*.jar app.jar

ENTRYPOINT ["java", "-jar", "app.jar"]
